/* Local, silent canvas exporter. No upload, remote library or capture permission. */
(() => {
  'use strict';
  const u8 = (...a) => Uint8Array.of(...a);
  const u16 = n => u8(n >>> 8, n);
  const u32 = n => u8(n >>> 24, n >>> 16, n >>> 8, n);
  const ascii = s => new TextEncoder().encode(s);
  const blank = n => new Uint8Array(n);
  const size = parts => parts.reduce((n, a) => n + a.byteLength, 0);
  function join(...parts) {
    const bytes = blank(size(parts));
    let i = 0;
    for (const part of parts) { bytes.set(part, i); i += part.byteLength; }
    return bytes;
  }
  const box = (id, ...data) => join(u32(size(data) + 8), ascii(id), ...data);
  const full = (id, flags, ...data) => box(id, u32(flags), ...data);

  // One video track. Each encoder output is one complete length-prefixed AVC sample.
  function mp4(samples, avcC, w, h, fps) {
    if (!avcC || avcC[0] !== 1 || !samples[0]?.key) throw Error('Incomplete AVC stream.');
    const ftyp = box('ftyp', ascii('isom'), u32(512), ascii('isomiso2avc1mp41'));
    const matrix = join(u32(65536), blank(12), u32(65536), blank(12), u32(0x40000000));
    const count = samples.length, step = 1000, clock = u32(fps * step), total = u32(count * step);
    const mvhd = full('mvhd', 0, blank(8), clock, total, u32(65536), u16(256), blank(10), matrix, blank(24), u32(2));
    const tkhd = full('tkhd', 7, blank(8), u32(1), blank(4), total, blank(16), matrix, u32(w * 65536), u32(h * 65536));
    // Samples are stored in decode order. Represent reordered output with unsigned
    // composition offsets and an edit that removes the added leading delay.
    const offsets = samples.map((s, i) => (s.index - i) * step);
    const delay = -Math.min(0, ...offsets);
    const edts = delay ? box('edts', full('elst', 0, u32(1), total, u32(delay), u32(65536))) : blank(0);
    const ctts = delay ? full('ctts', 0, u32(count), ...offsets.map(t => join(u32(1), u32(t + delay)))) : blank(0);
    const mdhd = full('mdhd', 0, blank(8), clock, total, u16(0x55c4), u16(0));
    const hdlr = full('hdlr', 0, u32(0), ascii('vide'), blank(12), ascii('Video'), u8(0));
    const vmhd = full('vmhd', 1, blank(8));
    const dinf = box('dinf', full('dref', 0, u32(1), full('url ', 1)));
    const avc1 = box('avc1', blank(6), u16(1), blank(16), u16(w), u16(h),
      u32(0x480000), u32(0x480000), u32(0), u16(1), blank(32), u16(24), u16(65535), box('avcC', avcC));
    const stsd = full('stsd', 0, u32(1), avc1);
    const stts = full('stts', 0, u32(1), u32(count), u32(step));
    const stsc = full('stsc', 0, u32(1), u32(1), u32(count), u32(1));
    const keys = samples.flatMap((s, i) => s.key ? [u32(i + 1)] : []);
    const stss = full('stss', 0, u32(keys.length), ...keys);
    const data = samples.map(s => s.bytes);
    const stsz = full('stsz', 0, u32(0), u32(count), ...data.map(b => u32(b.length)));
    function movie(start) {
      const stco = full('stco', 0, u32(1), u32(start));
      const stbl = box('stbl', stsd, stts, ctts, stss, stsc, stsz, stco);
      const mdia = box('mdia', mdhd, hdlr, box('minf', vmhd, dinf, stbl));
      return box('moov', mvhd, box('trak', tkhd, edts, mdia));
    }
    const moov = movie(ftyp.length + movie(0).length + 8);
    return new Blob([ftyp, moov, u32(size(data) + 8), ascii('mdat'), ...data], { type: 'video/mp4' });
  }

  const cancelled = () => new DOMException('Export cancelled.', 'AbortError');
  function check(signal) { if (signal?.aborted) throw cancelled(); }
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  function bounded(promise, signal, ms) {
    return new Promise((resolve, reject) => {
      const abort = () => reject(cancelled());
      const timer = setTimeout(() => reject(Error('Video encoder took too long.')), ms);
      signal?.addEventListener('abort', abort, { once: true });
      promise.then(resolve, reject).finally(() => {
        clearTimeout(timer);
        signal?.removeEventListener('abort', abort);
      });
      if (signal?.aborted) abort();
    });
  }

  async function encode(options, config) {
    const { canvas, draw, fps, frames, signal, onProgress } = options;
    const samples = [];
    let description, failure;
    const encoder = new VideoEncoder({
      output(chunk, metadata) {
        try {
          const desc = metadata?.decoderConfig?.description;
          if (desc) {
            const next = ArrayBuffer.isView(desc) ?
              new Uint8Array(desc.buffer, desc.byteOffset, desc.byteLength) : new Uint8Array(desc);
            if (description && (description.length !== next.length || next.some((b, i) => b !== description[i])))
              throw Error('AVC parameters changed during encoding.');
            description = next.slice();
          }
          const bytes = blank(chunk.byteLength);
          chunk.copyTo(bytes);
          samples.push({index: Math.round(chunk.timestamp * fps / 1e6), key: chunk.type === 'key', bytes});
        } catch (e) { failure = e; }
      },
      error(e) { failure = e; }
    });
    try {
      encoder.configure(config);
      const stamp = i => Math.round(i * 1e6 / fps);
      for (let i = 0; i < frames; ++i) {
        check(signal);
        const deadline = performance.now() + 9000;
        while (encoder.encodeQueueSize >= 5) {
          check(signal);
          if (failure || performance.now() > deadline) throw failure || Error('Encoder stalled.');
          await sleep(5);
        }
        if (failure) throw failure;
        draw(i / fps);
        const f = new VideoFrame(canvas, {timestamp: stamp(i), duration: stamp(i + 1) - stamp(i)});
        try { encoder.encode(f, {keyFrame: i % (2 * fps) === 0}); }
        finally { f.close(); }
        if (i % 4 === 0) {
          onProgress(i / frames * .98, 'Encoding MP4');
          await sleep(0);
        }
      }
      await bounded(encoder.flush(), signal, 15000);
      check(signal);
      if (failure) throw failure;
      if (samples.length !== frames || new Set(samples.map(s => s.index)).size !== frames ||
          samples.some(s => s.index < 0 || s.index >= frames || !s.bytes.length))
        throw Error('Some video frames are missing.');
      return mp4(samples, description, canvas.width, canvas.height, fps);
    } finally {
      if (encoder.state !== 'closed') encoder.close();
    }
  }

  async function record(options, mimeType) {
    const {canvas, fps, frames, draw, signal, bitrate, onProgress} = options;
    check(signal);
    const mp4Output = mimeType.startsWith('video/mp4');
    const progress = mp4Output ? 'Recording MP4' : 'Recording WebM';
    const pieces = [];
    const stream = canvas.captureStream(fps);
    let recorder, failure, ended = false;
    try {
      recorder = new MediaRecorder(stream, {mimeType, videoBitsPerSecond: bitrate});
      const stopped = new Promise(resolve => {
        recorder.ondataavailable = e => { if (e.data.size) pieces.push(e.data); };
        recorder.onerror = e => { failure = e.error || Error('Video recording failed.'); resolve(); };
        recorder.onstop = () => { ended = true; resolve(); };
      });
      onProgress(0, progress);
      draw(0);
      recorder.start();
      const start = performance.now(), duration = frames / fps * 1000;
      let last = -1;
      for (;;) {
        check(signal);
        if (failure || ended) throw failure || Error('Video recording interrupted.');
        if (document.hidden) throw Error('Please keep this page visible during recording.');
        const elapsed = performance.now() - start;
        if (elapsed >= duration) break;
        const index = Math.min(frames - 1, Math.floor(elapsed * fps / 1000));
        if (index !== last) {
          draw(index / fps);
          last = index;
          if (index % 3 === 0) onProgress(elapsed / duration, progress);
        }
        await sleep(Math.max(1, Math.min(35, start + (index + 1) * 1000 / fps - performance.now())));
      }
      recorder.stop();
      await bounded(stopped, signal, 10000);
      if (failure) throw failure;
      if (!pieces.length) throw Error('Empty recording.');
      const first = new Uint8Array(await pieces[0].slice(0, 8).arrayBuffer());
      const isMP4 = String.fromCharCode(...first.slice(4)) === 'ftyp';
      const isWebM = first[0] === 0x1a && first[1] === 0x45 && first[2] === 0xdf && first[3] === 0xa3;
      if (!isMP4 && !isWebM) throw Error('Unknown video container.');
      return new Blob(pieces, {type: isMP4 ? 'video/mp4' : 'video/webm'});
    } finally {
      if (recorder && recorder.state !== 'inactive') recorder.stop();
      stream.getTracks().forEach(track => track.stop());
    }
  }

  async function exportVideo({canvas, draw, duration = 18, fps = 24, onProgress = () => {}, signal}) {
    check(signal);
    const {width, height} = canvas;
    const frames = Math.round(duration * fps);
    if (!Number.isInteger(fps) || fps < 1 || fps > 60 || !Number.isFinite(frames) ||
        frames < 1 || frames > 7200 || !width || !height || typeof draw !== 'function')
      throw Error('Check the reel dimensions and duration.');
    const bitrate = Math.round(Math.min(10000000, Math.max(1600000, width * height * fps * .22)));
    const options = {canvas, draw, frames, fps, signal, bitrate, onProgress};
    const done = blob => { check(signal); onProgress(1, 'Ready'); return blob; };
    if (window.VideoEncoder && window.VideoFrame && !(width % 2 || height % 2)) {
      const small = Math.ceil(width / 16) * Math.ceil(height / 16) <= 3600 && fps <= 30;
      const codecs = small ? ['avc1.42E01F','avc1.42001F','avc1.4D401F'] : ['avc1.42E02A','avc1.4D402A'];
      for (const codec of codecs) {
        const config = {codec, width, height, bitrate, framerate: fps, latencyMode: 'realtime', avc: {format: 'avc'}};
        let supported;
        try { supported = (await VideoEncoder.isConfigSupported(config)).supported; } catch { continue; }
        check(signal);
        if (!supported) continue;
        try { return done(await encode(options, config)); }
        catch (error) {
          check(signal);
          if (error.name === 'SecurityError') throw error;
          break;
        }
      }
    }
    if (window.MediaRecorder && canvas.captureStream) {
      const formats = ['video/mp4;codecs=avc1.42E01F', 'video/mp4', 'video/webm;codecs=vp8', 'video/webm'];
      for (const type of formats) {
        check(signal);
        if (!MediaRecorder.isTypeSupported(type)) continue;
        const started = performance.now();
        try { return done(await record(options, type)); }
        catch (error) {
          check(signal);
          if (error.name === 'SecurityError' || document.hidden || performance.now() - started > 2000) throw error;
        }
      }
    }
    throw Error('This browser could not export video. Save the PNG instead.');
  }
  window.ReelEncoder = Object.freeze({export: exportVideo});
})();

// Downsample the recorder's mono source to the provider's PCM rate. Carry
// fractional sample clocks across worklet blocks (including 44.1 kHz inputs).
class SttCapture extends AudioWorkletProcessor {
  constructor({ processorOptions: { rate } }) {
    super();
    this.rate = rate;
    this.clock = this.sum = this.count = this.offset = 0;
    this.frame = new Int16Array(rate * 0.08);
    this.port.onmessage = () => {
      this.stopped = true;
      if (this.offset) this.port.postMessage(this.frame.slice(0, this.offset).buffer);
      this.port.postMessage("end");
    };
  }
  process(inputs) {
    if (this.stopped) return false;
    for (const sample of inputs[0]?.[0] ?? []) {
      this.sum += sample;
      this.count++;
      this.clock += this.rate;
      if (this.clock < sampleRate) continue;
      this.clock -= sampleRate;
      const value = Math.max(-1, Math.min(1, this.sum / this.count));
      this.sum = this.count = 0;
      this.frame[this.offset++] = value * (value < 0 ? 32768 : 32767);
      if (this.offset === this.frame.length) {
        this.port.postMessage(this.frame.buffer, [this.frame.buffer]);
        this.frame = new Int16Array(this.rate * 0.08);
        this.offset = 0;
      }
    }
    return true;
  }
}
registerProcessor("stt-capture", SttCapture);

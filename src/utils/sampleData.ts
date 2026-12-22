export const SAMPLE_DATASET_FILENAME = 'vgt_engine_performance_sample.csv';

/**
 * Generates a realistic 120-row Variable Geometry Turbocharger (VGT)
 * engine dynamometer / transient load run dataset (0.0s to 59.5s at 0.5s steps).
 * Models idle -> turbo spool-up -> peak boost -> cruise -> load transient -> coast-down,
 * including realistic sensor noise and two mild boost overshoot points for box plot analysis.
 */
export function generateSampleCsvText(): string {
  const rows: string[] = ['Time_s,VGT_Position_percent,MAP_kPa'];

  for (let i = 0; i < 120; i++) {
    const t = +(i * 0.5).toFixed(1);
    let vgt = 25;
    let baseMap = 105;

    if (t < 8) {
      // Phase 1: Warm Idle (low VGT vane closure, near-atmospheric MAP ~102-108 kPa)
      vgt = 22 + Math.sin(t * 0.8) * 2.5;
      baseMap = 104 + Math.sin(t * 0.9) * 1.8;
    } else if (t < 20) {
      // Phase 2: Acceleration & VGT Spool-Up (vanes close toward 78% to build boost)
      const p = (t - 8) / 12;
      const smooth = p * p * (3 - 2 * p);
      vgt = 22 + smooth * 58 + Math.sin(t * 1.3) * 1.6;
      baseMap = 105 + smooth * 112 + Math.cos(t * 1.1) * 2.4;
    } else if (t < 32) {
      // Phase 3: High-Load Boost Plateau (VGT modulating 72-86%, high MAP 205-232 kPa)
      vgt = 78 + Math.sin((t - 20) * 0.65) * 6.5;
      baseMap = 218 + Math.sin((t - 20) * 0.7) * 9.5;
    } else if (t < 44) {
      // Phase 4: Mid-Load Highway Cruise (VGT opens to 45-58%, steady MAP 152-172 kPa)
      const p = Math.min(1, (t - 32) / 4);
      vgt = (78 * (1 - p) + 51 * p) + Math.sin(t * 0.9) * 4.2;
      baseMap = (218 * (1 - p) + 162 * p) + Math.cos(t * 0.85) * 5.0;
    } else if (t < 52) {
      // Phase 5: Second Passing Surge (VGT closes briefly to 82-90%)
      const p = Math.sin(((t - 44) / 8) * Math.PI);
      vgt = 51 + p * 38 + Math.sin(t * 1.4) * 1.5;
      baseMap = 162 + p * 76 + Math.cos(t * 1.2) * 2.5;
    } else {
      // Phase 6: Deceleration & Vane Opening (VGT opens back toward 18-26%)
      const p = (t - 52) / 7.5;
      const smooth = p * p * (3 - 2 * p);
      vgt = 51 - smooth * 31 + Math.sin(t * 1.1) * 1.4;
      baseMap = 162 - smooth * 58 + Math.cos(t * 1.0) * 1.8;
    }

    // Deterministic sensor ripple
    const rippleVgt = Math.sin(i * 2.37) * 1.1;
    let rippleMap = Math.cos(i * 1.91) * 2.2;

    // Introduce 2 authentic transient boost-spike / wastegate-lag readings for outlier teaching
    if (i === 53) {
      vgt = 91.4;
      rippleMap += 132.0; // Brief overboost spike during transient peak
    } else if (i === 97) {
      vgt = 88.6;
      rippleMap += 126.0; // Brief passing surge spike
    }

    const finalVgt = Math.max(5, Math.min(98, +(vgt + rippleVgt).toFixed(2)));
    const finalMap = Math.max(95, +(baseMap + rippleMap).toFixed(2));

    rows.push(`${t.toFixed(1)},${finalVgt.toFixed(2)},${finalMap.toFixed(2)}`);
  }

  return rows.join('\n');
}

export function downloadSampleCsvFile(): void {
  const csv = generateSampleCsvText();
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = SAMPLE_DATASET_FILENAME;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

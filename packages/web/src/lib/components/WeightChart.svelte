<script lang="ts">
  export let points: Array<{ day_num: number; date: Date; weight_kg: number; pain_flag: boolean }>;
  export let prWeight: number;

  const W = 600;
  const H = 220;
  const PAD = { top: 24, right: 24, bottom: 36, left: 48 };

  $: innerW = W - PAD.left - PAD.right;
  $: innerH = H - PAD.top - PAD.bottom;

  $: minW = Math.max(0, Math.min(...points.map((p) => p.weight_kg)) - 5);
  $: maxW = Math.max(prWeight, ...points.map((p) => p.weight_kg)) + 5;
  $: rangeW = maxW - minW || 1;

  $: minDay = points[0]?.day_num ?? 0;
  $: maxDay = points[points.length - 1]?.day_num ?? 1;
  $: rangeDay = maxDay - minDay || 1;

  function xPos(dayNum: number): number {
    return PAD.left + ((dayNum - minDay) / rangeDay) * innerW;
  }

  function yPos(weight: number): number {
    return PAD.top + innerH - ((weight - minW) / rangeW) * innerH;
  }

  $: polyline = points.map((p) => `${xPos(p.day_num)},${yPos(p.weight_kg)}`).join(' ');
  $: prY = yPos(prWeight);

  // Y-axis tick values
  $: yTicks = Array.from({ length: 5 }, (_, i) =>
    Math.round(minW + (rangeW * i) / 4),
  );

  function formatDate(d: Date): string {
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: '2-digit' });
  }
</script>

<div class="chart-wrap">
  <svg viewBox="0 0 {W} {H}" class="chart" role="img" aria-label="Weight progression chart">
    <!-- PR reference line -->
    {#if prWeight > 0}
      <line
        x1={PAD.left} y1={prY}
        x2={W - PAD.right} y2={prY}
        stroke="var(--color-accent)" stroke-width="1" stroke-dasharray="4 3" opacity="0.5"
      />
      <text x={W - PAD.right + 4} y={prY + 4} fill="var(--color-accent)" font-size="10" opacity="0.7">PR</text>
    {/if}

    <!-- Y-axis ticks -->
    {#each yTicks as tick}
      <line
        x1={PAD.left - 4} y1={yPos(tick)}
        x2={PAD.left} y2={yPos(tick)}
        stroke="var(--color-border)" stroke-width="1"
      />
      <text x={PAD.left - 8} y={yPos(tick) + 4} text-anchor="end" fill="var(--color-muted)" font-size="10">
        {tick}
      </text>
    {/each}

    <!-- Axes -->
    <line x1={PAD.left} y1={PAD.top} x2={PAD.left} y2={PAD.top + innerH} stroke="var(--color-border)" stroke-width="1" />
    <line x1={PAD.left} y1={PAD.top + innerH} x2={W - PAD.right} y2={PAD.top + innerH} stroke="var(--color-border)" stroke-width="1" />

    <!-- Line (hidden if single point) -->
    {#if points.length > 1}
      <polyline
        points={polyline}
        fill="none"
        stroke="var(--color-accent)"
        stroke-width="2"
        stroke-linejoin="round"
        stroke-linecap="round"
      />
    {/if}

    <!-- Data points -->
    {#each points as p}
      <circle
        cx={xPos(p.day_num)}
        cy={yPos(p.weight_kg)}
        r={points.length === 1 ? 5 : 3.5}
        fill={p.pain_flag ? 'var(--color-pain)' : 'var(--color-accent)'}
        stroke="var(--color-bg)"
        stroke-width="1.5"
      >
        <title>Day {p.day_num} · {formatDate(p.date)} · {p.weight_kg} kg{p.pain_flag ? ' 💢' : ''}</title>
      </circle>
    {/each}

    <!-- X-axis labels: first, last, and every ~10 points -->
    {#each points.filter((_, i) => i === 0 || i === points.length - 1 || (points.length > 2 && i % Math.max(1, Math.floor(points.length / 5)) === 0)) as p}
      <text
        x={xPos(p.day_num)}
        y={PAD.top + innerH + 14}
        text-anchor="middle"
        fill="var(--color-muted)"
        font-size="9"
      >
        {p.day_num}
      </text>
    {/each}

    <!-- Axis labels -->
    <text x={PAD.left - 36} y={PAD.top + innerH / 2} text-anchor="middle" fill="var(--color-muted)" font-size="10"
      transform="rotate(-90 {PAD.left - 36} {PAD.top + innerH / 2})">kg</text>
    <text x={PAD.left + innerW / 2} y={H - 2} text-anchor="middle" fill="var(--color-muted)" font-size="10">Day #</text>
  </svg>
</div>

<style>
  .chart-wrap {
    width: 100%;
    overflow-x: auto;
  }

  .chart {
    width: 100%;
    max-width: 600px;
    display: block;
  }
</style>

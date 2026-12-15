const MAP_WIDTH = 900;
const MAP_HEIGHT = 700;
const LABEL_GAP = 9;

export function labelBounds(label) {
  return {
    left: label.x - label.width / 2,
    right: label.x + label.width / 2,
    top: label.y - label.height / 2,
    bottom: label.y + label.height / 2,
  };
}

export function labelsOverlap(first, second, gap = 0) {
  const a = labelBounds(first);
  const b = labelBounds(second);
  return (
    a.left < b.right + gap &&
    a.right + gap > b.left &&
    a.top < b.bottom + gap &&
    a.bottom + gap > b.top
  );
}

function textWidth(text, fontSize = 13) {
  return Math.ceil(
    [...text].reduce(
      (width, character) =>
        width + (/[^\x00-\x7F]/.test(character) ? fontSize : fontSize * 0.67),
      0,
    ) + 24,
  );
}

export function layoutMapLabels(places, families) {
  const labels = [
    {
      id: "city-kyoto",
      kind: "city",
      text: "京 都",
      x: 694,
      y: 30,
      width: 94,
      height: 38,
    },
    {
      id: "city-osaka",
      kind: "city",
      text: "大 阪",
      x: 300,
      y: 298,
      width: 94,
      height: 38,
    },
    {
      id: "route-kyoto-osaka",
      kind: "route",
      target: "kyoto-osaka",
      text: "東海道新幹線 · 約 13–15 分",
      x: 545,
      y: 262,
      width: 196,
      height: 27,
    },
    {
      id: "route-haruka",
      kind: "route",
      target: "haruka",
      text: "HARUKA · 約 75–80 分",
      x: 560,
      y: 330,
      width: 170,
      height: 27,
    },
  ];

  for (const family of families) {
    if (!family.portrait) continue;
    const { labelX, labelY, scale = 1 } = family.portrait;
    const nameHeight = 25 * scale;
    const childrenHeight = 18 * scale;
    labels.push(
      {
        id: `family-${family.id}`,
        kind: "family",
        target: family.id,
        text: `${family.name} · ${family.members.length} 人`,
        x: labelX,
        y: labelY,
        width: (family.id === "dodo" ? 140 : 188) * scale,
        height: nameHeight,
        scale,
      },
      {
        id: `children-${family.id}`,
        kind: "children",
        target: family.id,
        text: family.children
          .map((child) => `${child.name} ${child.ageLabel}`)
          .join("・"),
        x: labelX,
        y: labelY + nameHeight / 2 + LABEL_GAP + 0.5 + childrenHeight / 2,
        width: (family.id === "dodo" ? 100 : 240) * scale,
        height: childrenHeight,
        scale,
      },
    );
  }

  for (let i = 0; i < labels.length; i++) {
    for (const other of labels.slice(i + 1)) {
      if (labelsOverlap(labels[i], other, LABEL_GAP)) {
        throw new Error(
          `Reserved map labels overlap: ${labels[i].id}, ${other.id}`,
        );
      }
    }
  }

  for (const place of places) {
    const text = place.mapName || place.name;
    const base = {
      id: `place-${place.id}`,
      kind: "place",
      target: place.id,
      text,
      width: Math.max(72, textWidth(text)),
      height: 27,
    };
    const candidates = [
      ...(place.label ? [place.label] : []),
      [0, 56],
      [0, 82],
      [0, -65],
      [-85, 55],
      [85, 55],
      [-115, 0],
      [115, 0],
      [-85, -55],
      [85, -55],
      [0, 110],
    ];
    const candidate = candidates
      .map(([dx, dy]) => ({ ...base, x: place.x + dx, y: place.y + dy }))
      .find((label) => {
        const bounds = labelBounds(label);
        return (
          bounds.left >= 10 &&
          bounds.right <= MAP_WIDTH - 10 &&
          bounds.top >= 10 &&
          bounds.bottom <= MAP_HEIGHT - 10 &&
          !labels.some((existing) => labelsOverlap(existing, label, LABEL_GAP))
        );
      });
    if (!candidate)
      throw new Error(`No clear label position for ${place.name}`);
    labels.push(candidate);
  }

  return labels;
}

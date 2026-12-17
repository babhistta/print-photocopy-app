// Kartu-kartu halaman. Kartu bisa ditarik untuk mengubah urutan halaman.
import { useState } from "react";
import PageCard from "./PageCard.jsx";

/**
 * onReorder(idYangDipindah, idTujuan, sesudahTujuan)
 * dragRef.current berisi id halaman yang sedang ditarik (supaya tarikan ini tidak dianggap file masuk).
 */
export default function PageGrid({ pages, fileOf, settings, dragRef, onReorder, ...cardProps }) {
  const [dragId, setDragId] = useState(null);
  const [drop, setDrop] = useState(null); // { id, side: "L" | "R" }

  const cardOf = (e) => e.target.closest?.(".pg");
  const sideOf = (e, card) => {
    const r = card.getBoundingClientRect();
    return e.clientX < r.left + r.width / 2 ? "L" : "R";
  };
  const end = () => {
    dragRef.current = null;
    setDragId(null);
    setDrop(null);
  };

  const num = settings.tool === "num" ? settings.num : null;
  const wm = settings.tool === "wm" ? settings.wm : null;

  return (
    <div
      className="grid"
      onDragStart={(e) => {
        const card = cardOf(e);
        if (!card) return;
        dragRef.current = card.dataset.id;
        setDragId(card.dataset.id);
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/x-bn-page", card.dataset.id);
      }}
      onDragEnd={end}
      onDragOver={(e) => {
        if (!dragRef.current) return;
        e.preventDefault();
        e.stopPropagation();
        const card = cardOf(e);
        if (!card || card.dataset.id === dragRef.current) return setDrop(null);
        const side = sideOf(e, card);
        if (drop?.id !== card.dataset.id || drop?.side !== side) setDrop({ id: card.dataset.id, side });
      }}
      onDrop={(e) => {
        if (!dragRef.current) return;
        e.preventDefault();
        e.stopPropagation();
        const card = cardOf(e);
        if (card && card.dataset.id !== dragRef.current) onReorder(dragRef.current, card.dataset.id, sideOf(e, card) === "R");
        end();
      }}
    >
      {pages.map((p, i) => (
        <PageCard
          key={p.id}
          page={p}
          index={i}
          total={pages.length}
          file={fileOf(p.fid)}
          imgOpts={settings.img}
          num={num}
          wm={wm}
          tool={settings.tool}
          dragging={dragId === p.id}
          drop={drop?.id === p.id ? drop.side : null}
          {...cardProps}
        />
      ))}
    </div>
  );
}

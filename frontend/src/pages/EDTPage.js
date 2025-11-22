import React, { useEffect, useState, useRef } from "react";
import seanceService from "../services/seanceService";
import enseignantService from "../services/enseignantService";
import salleService from "../services/salleService";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import "./EDTPage.css";

const DAYS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];

// utilitaires date/heure
function startOfWeek(date) {
  const d = new Date(date);
  const jsDay = d.getDay();
  const diff = (jsDay + 6) % 7;
  d.setDate(d.getDate() - diff);
  d.setHours(0,0,0,0);
  return d;
}
function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}
function formatDateYYYYMMDD(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth()+1).padStart(2,"0");
  const day = String(d.getDate()).padStart(2,"0");
  return `${y}-${m}-${day}`;
}
function prettyDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr + "T00:00:00");
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

function timeOverlap(aStart, aEnd, bStart, bEnd) {
  return !(aEnd <= bStart || bEnd <= aStart);
}


export default function EDTWeek() {
  const [referenceDate, setReferenceDate] = useState(() => new Date().toISOString().slice(0,10));
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date()));
  const [seances, setSeances] = useState([]);
  const [enseignants, setEnseignants] = useState([]);
  const [salles, setSalles] = useState([]);

  const [timeSlots, setTimeSlots] = useState([]); 
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);

  const [form, setForm] = useState({
    date: "",
    heuredebut: "",
    heurefin: "",
    matiere: "",
    classe: "",
    mention: "",
    immatricule: "",
    idsalle: ""
  });

  const weekRef = useRef(null);
  const [exportEnabled, setExportEnabled] = useState(false);

  useEffect(() => {
    setWeekStart(startOfWeek(new Date(referenceDate)));
  }, [referenceDate]);

  useEffect(() => { loadAll(); }, []);

  useEffect(() => {

    const combos = {};
    seances.forEach(s => {
      if (!s.heuredebut || !s.heurefin) return;
      const key = `${s.heuredebut}-${s.heurefin}`;
      combos[key] = { start: s.heuredebut, end: s.heurefin };
    });

    const defaultSlots = [
      { start: "08:00", end: "10:00" },
      { start: "10:00", end: "12:00" },
      { start: "14:00", end: "16:00" },
      { start: "16:00", end: "18:00" }
    ];
    const combined = Object.values(combos);
    if (combined.length === 0) {
      setTimeSlots(defaultSlots);
    } else {

      combined.sort((a,b) => a.start.localeCompare(b.start));
      setTimeSlots(combined);
    }

    setExportEnabled(seances.some(s => isDateInCurrentWeek(s.date)));
  }, [seances, weekStart]);

  const loadAll = async () => {
    try {
      const [sRes, eRes, rRes] = await Promise.all([
        seanceService.getAll(),
        enseignantService.getAll(),
        salleService.getAll()
      ]);
      setSeances(sRes.data || []);
      setEnseignants(eRes.data || []);
      setSalles(rRes.data || []);
    } catch (err) {
      console.error("loadAll error:", err);
      alert("Erreur chargement données (voir console).");
    }
  };

  const isDateInCurrentWeek = (dateStr) => {
    if (!dateStr) return false;
    const d = new Date(dateStr + "T00:00:00");
    d.setHours(0,0,0,0);
    return d >= weekStart && d < addDays(weekStart, 6);
  };

 
  const getTeacherName = (imm) => {
    const t = enseignants.find(x => x.immatricule === imm);
    return t ? t.nom : imm;
  };


  const availableEnseignants = enseignants.filter(e => String(e.disponibilite).toLowerCase() === "dispo");


  const openAddModal = (preset = {}) => {
    setEditing(null);
    setForm({
      date: preset.date || formatDateYYYYMMDD(new Date()),
      heuredebut: preset.heuredebut || "",
      heurefin: preset.heurefin || "",
      matiere: preset.matiere || "",
      classe: preset.classe || "",
      mention: preset.mention || "",
      immatricule: preset.immatricule || "",
      idsalle: preset.idsalle || ""
    });
    setShowModal(true);
  };

  const openEditModal = (s) => {
    setEditing(s);
    setForm({
      date: s.date,
      heuredebut: s.heuredebut,
      heurefin: s.heurefin,
      matiere: s.matiere,
      classe: s.classe,
      mention: s.mention,
      immatricule: s.immatricule,
      idsalle: s.idsalle ? String(s.idsalle) : ""
    });
    setShowModal(true);
  };

  const closeModal = () => { setShowModal(false); setEditing(null); };

  const validateForm = () => {
    if (!form.date || !form.heuredebut || !form.heurefin || !form.matiere ||
        !form.classe || !form.mention || !form.immatricule || !form.idsalle) {
      alert("Tous les champs sont obligatoires.");
      return false;
    }
    if (form.heurefin <= form.heuredebut) { alert("Heure fin doit être après heure début."); return false; }
    return true;
  };

  const checkConflictClient = (payload, ignoreId = null) => {
    const sameDay = seances.filter(s => s.date === payload.date && s.idseance !== ignoreId);
    for (const s of sameDay) {
      if (timeOverlap(s.heuredebut, s.heurefin, payload.heuredebut, payload.heurefin)) {
        if (String(s.immatricule) === String(payload.immatricule)) {
          return { ok: false, reason: "Conflit : enseignant déjà occupé sur cette plage." };
        }
        if (Number(s.idsalle) === Number(payload.idsalle)) {
          return { ok: false, reason: "Conflit : salle déjà occupée sur cette plage." };
        }
      }
    }
    return { ok: true };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const payload = {
      date: form.date,
      heuredebut: form.heuredebut,
      heurefin: form.heurefin,
      matiere: form.matiere,
      classe: form.classe,
      mention: form.mention,
      immatricule: form.immatricule,
      idsalle: Number(form.idsalle)
    };

    const conflict = checkConflictClient(payload, editing ? editing.idseance : null);
    if (!conflict.ok) { alert(conflict.reason); return; }

    try {
      if (editing) await seanceService.update(editing.idseance, payload);
      else await seanceService.create(payload);
      await loadAll();
      closeModal();
    } catch (err) {
      console.error("submit error:", err);
      alert("Erreur serveur : " + (err?.response?.data?.error || err.message));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Supprimer cette séance ?")) return;
    try {
      await seanceService.delete(id);
      await loadAll();
    } catch (err) {
      console.error("delete error:", err);
      alert("Erreur suppression");
    }
  };


  const handleExportWeekPDF = async () => {
    if (!exportEnabled) {
      alert("Pas de séances dans la semaine à exporter.");
      return;
    }
    const el = weekRef.current;
    if (!el) return;
    try {
 
      el.classList.add("hide-actions");

      const header = document.createElement("div");
      header.className = "edtweek-pdf-header";
      const weekMonday = formatDateYYYYMMDD(weekStart);
      header.innerText = `EDT — semaine du ${prettyDate(weekMonday)}`;
      el.prepend(header);

      const canvas = await html2canvas(el, { scale: 2 });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("landscape", "pt", "a4");
      const pdfW = pdf.internal.pageSize.getWidth();
      const pdfH = pdf.internal.pageSize.getHeight();
      const ratio = Math.min(pdfW / canvas.width, pdfH / canvas.height);
      const imgW = canvas.width * ratio;
      const imgH = canvas.height * ratio;
      pdf.addImage(imgData, "PNG", (pdfW - imgW)/2, 20, imgW, imgH);
      pdf.save(`EDT_semaine_${formatDateYYYYMMDD(weekStart)}.pdf`);

      
      el.removeChild(header);
    } catch (err) {
      console.error("export error:", err);
      alert("Erreur export PDF : " + err.message);
    } finally {
     
      const el2 = weekRef.current;
      if (el2) el2.classList.remove("hide-actions");
    }
  };

  
  const renderCell = (start, end, dayIndex) => {
    const date = formatDateYYYYMMDD(addDays(weekStart, dayIndex));
    const items = seances
      .filter(s => s.date === date && s.heuredebut === start && s.heurefin === end)
      .sort((a,b) => a.heuredebut.localeCompare(b.heuredebut));

    return (
      <div className="edtweek-cell">
        {items.map(it => (
          <div key={it.idseance} className="edtweek-entry">
            <div className="edtweek-entry-top">{it.matiere} — {it.mention}</div>
            <div className="edtweek-entry-sub">
              {it.classe} • {getTeacherName(it.immatricule)} • Salle {it.idsalle}
            </div>
            <div className="edtweek-entry-actions">
              <button onClick={() => openEditModal(it)}>✏️</button>
              <button onClick={() => handleDelete(it.idseance)}>🗑️</button>
            </div>
          </div>
        ))}

        
        {items.length < 3 ? (
          <div className="edtweek-addsmall">
            <button onClick={() => openAddModal({ date, heuredebut: start, heurefin: end })}>＋</button>
          </div>
        ) : (
          <div className="edtweek-fullnote">Max</div>
        )}
      </div>
    );
  };

  return (
    <div className="edtweek-root">
      <div className="edtweek-header">
        <div>
          <label>Semaine de : </label>
          <input type="date" value={referenceDate} onChange={e => setReferenceDate(e.target.value)} />
          <button onClick={() => setWeekStart(startOfWeek(new Date(referenceDate)))}>Aller</button>
        </div>

        <div className="edtweek-actions">
          <button onClick={() => openAddModal()}>Ajouter séance</button>
          <button onClick={handleExportWeekPDF} disabled={!exportEnabled}>Exporter PDF (semaine)</button>
          <button onClick={async () => {
            if (!window.confirm("Réinitialiser toutes les séances ?")) return;
            const all = await seanceService.getAll();
            for (const s of (all.data||[])) await seanceService.delete(s.idseance);
            await loadAll();
          }}>Réinitialiser</button>
        </div>
      </div>

      
      <div className="edtweek-table" ref={weekRef}>
        
        <div className="edtweek-row edtweek-row-head">
          <div className="edtweek-cell left head">Jour / Créneau</div>
          {DAYS.map((d,i) => (
            <div key={i} className="edtweek-cell head">
              <div>{d}</div>
              <div className="edtweek-date-small">{prettyDate(formatDateYYYYMMDD(addDays(weekStart,i)))}</div>
            </div>
          ))}
        </div>

        
        {timeSlots.map((slot, ri) => (
          <div key={ri} className="edtweek-row">
            <div className="edtweek-cell left">{slot.start} - {slot.end}</div>
            {DAYS.map((_, di) => renderCell(slot.start, slot.end, di))}
          </div>
        ))}

        
        {timeSlots.length === 0 && (
          <div style={{ padding: 20, color: "#666" }}>Aucun créneau trouvé. Clique sur "Ajouter séance" pour créer un premier créneau.</div>
        )}
      </div>

      
      {showModal && (
        <div className="edtweek-modal-overlay">
          <div className="edtweek-modal">
            <h3>{editing ? "Modifier séance" : "Ajouter séance"}</h3>
            <form onSubmit={handleSubmit}>
              <label>
                Date
                <input type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} required />
              </label>

              <div className="edtweek-row-inline">
                <label>
                  Heure début
                  <input type="time" value={form.heuredebut} onChange={e => setForm({...form, heuredebut: e.target.value})} required />
                </label>

                <label>
                  Heure fin
                  <input type="time" value={form.heurefin} onChange={e => setForm({...form, heurefin: e.target.value})} required />
                </label>
              </div>

              <label>
                Matière
                <input value={form.matiere} onChange={e => setForm({...form, matiere: e.target.value})} required />
              </label>

              <label>
                Mention
                <input value={form.mention} onChange={e => setForm({...form, mention: e.target.value})} required />
              </label>

              <label>
                Classe
                <input value={form.classe} onChange={e => setForm({...form, classe: e.target.value})} required />
              </label>

              <label>
                Enseignant (disponibles seulement)
                <select value={form.immatricule} onChange={e => setForm({...form, immatricule: e.target.value})} required>
                  <option value="">--Choisir--</option>
                  {availableEnseignants.map(t => (
                    <option key={t.immatricule} value={t.immatricule}>
                      {t.nom} ({t.immatricule})
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Salle
                <select value={form.idsalle} onChange={e => setForm({...form, idsalle: e.target.value})} required>
                  <option value="">--Choisir--</option>
                  {salles.map(s => <option key={s.idsalle} value={s.idsalle}>{s.nomsalle}</option>)}
                </select>
              </label>

              <div className="edtweek-modal-actions">
                <button type="submit">{editing ? "Enregistrer" : "Ajouter"}</button>
                <button type="button" onClick={closeModal}>Annuler</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

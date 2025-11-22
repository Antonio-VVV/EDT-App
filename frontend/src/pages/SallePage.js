import { useEffect, useState } from "react";
import salleService from "../services/salleService";

export default function SallePage() {
  const [salles, setSalles] = useState([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ nomsalle: "", capacite: "" });
  const [editingId, setEditingId] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => { loadData(); }, []);
  const loadData = () => { salleService.getAll().then(res => setSalles(res.data)); };

  const openAddModal = () => { setEditingId(null); setForm({ nomsalle:"", capacite:"" }); setShowModal(true); };
  const openEditModal = (s) => { setEditingId(s.idsalle); setForm({ nomsalle: s.nomsalle, capacite: s.capacite }); setShowModal(true); };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.nomsalle.trim()) { alert("Le nom de la salle est obligatoire"); return; }

    if (editingId) salleService.update(editingId, form).then(() => { loadData(); setShowModal(false); });
    else salleService.create(form).then(() => { loadData(); setShowModal(false); });
  };

  const deleteRow = (id) => { if(window.confirm("Supprimer cette salle ?")) salleService.delete(id).then(loadData); };

  const filtered = salles.filter(s => (s.nomsalle + " " + s.capacite).toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <h2>Gestion des Salles</h2>
      <button onClick={openAddModal}>➕ Ajouter</button>
      <input placeholder="Rechercher..." style={{ marginLeft:10 }} onChange={e => setSearch(e.target.value)} />
      <table border="1" width="100%" style={{ marginTop:15 }}>
        <thead><tr><th>ID</th><th>Nom Salle</th><th>Capacité</th><th>Actions</th></tr></thead>
        <tbody>
          {filtered.map(s => (
            <tr key={s.idsalle}>
              <td>{s.idsalle}</td>
              <td>{s.nomsalle}</td>
              <td>{s.capacite}</td>
              <td>
                <button onClick={() => openEditModal(s)}>✏️</button>
                <button onClick={() => deleteRow(s.idsalle)}>🗑️</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {showModal && (
        <div style={modalOverlayStyle}>
          <div style={modalStyle}>
            <h3>{editingId ? "Modifier salle" : "Ajouter une salle"}</h3>
            <form onSubmit={handleSubmit}>
              <input placeholder="Nom Salle" value={form.nomsalle} onChange={e => setForm({...form, nomsalle:e.target.value})} required />
              <input placeholder="Capacité" type="number" value={form.capacite} onChange={e => setForm({...form, capacite:e.target.value})} required />
              <button type="submit" style={{ marginRight:10 }}>{editingId ? "Modifier" : "Ajouter"}</button>
              <button type="button" onClick={() => setShowModal(false)}>Annuler</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const modalOverlayStyle = { position:"fixed", inset:0, background:"rgba(0,0,0,0.4)", display:"flex", justifyContent:"center", alignItems:"center", zIndex:1000 };
const modalStyle = { background:"white", padding:20, borderRadius:8, width:"350px", boxShadow:"0 5px 10px rgba(0,0,0,0.3)" };

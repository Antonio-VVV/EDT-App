import { useEffect, useState } from "react";
import enseignantService from "../services/enseignantService";

export default function EnseignantPage() {
    const [enseignants, setEnseignants] = useState([]);
    const [search, setSearch] = useState("");
    const [form, setForm] = useState({
        immatricule: "",
        nom: "",
        diplome: "",
        disponibilite: "dispo",
        telephone: ""
        
    });

    const [editingId, setEditingId] = useState(null);
    const [showModal, setShowModal] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = () => {
        enseignantService.getAll().then((res) => setEnseignants(res.data));
    };

    const openAddModal = () => {
        setEditingId(null);
        setForm({
            immatricule:"",
            nom:"",
            diplome:"",
            disponibilite:"dispo",
            telephone:""
        });
        setShowModal(true);
    };

    const openEditModal = (ens) => {
        setEditingId(ens.immatricule);
        setForm({
            immatricule: ens.immatricule,
            nom: ens.nom,
            diplome: ens.diplome,
            disponibilite: ens.disponibilite,
            telephone: ens.telephone
        });
        setShowModal(true);
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!form.immatricule.trim()) {
            alert("L'immatricule est obligatoire");
            return;
        }

        if (editingId) {
            enseignantService.update(editingId, form).then(() => {
                loadData();
                setShowModal(false);
            });
        }else {
            enseignantService.create(form).then(() => {
                loadData();
                setShowModal(false);
            });
        }
    };

    const deleteRow = (id) => {
        if(window.confirm("Voulez-vous vraiment supprimer cet enseignant ?")) {
            enseignantService.delete(id).then(loadData);
        }
    };

    const filtered = enseignants.filter((e) => (e.nom + "" + e.immatricule).toLowerCase().includes(search.toLowerCase()));

    return (
        <div>
            <h2>Gestion des Enseigants</h2>

            <button onClick={openAddModal}>Ajouter</button>

    { /*-------------------------------------Recherche------------------------------------------------*/ }
            <input 
                placeholder= "Rechercher (nom ou immatricule)..."
                style={{ marginLeft: 10}}
                onChange={(e) => setSearch(e.target.value)}
            />

    { /*-------------------------------------Tableau---------------------------------------------------*/ }
            <table border="1" width="100%" style={{marginTop: 15}}>
                <thead>
                    <tr>
                        <th>Immatricule</th>
                        <th>Nom</th>
                        <th>Diplôme</th>
                        <th>Disponibilite</th>
                        <th>Téléphone</th>
                        <th>Actions</th>
                    </tr>
                </thead>

                <tbody>
                    {filtered.map((e) => (
                        <tr key={e.immatricule}>
                            <td>{e.immatricule}</td>
                            <td>{e.nom}</td>
                            <td>{e.diplome}</td>
                            <td>{e.disponibilite}</td>
                            <td>{e.telephone}</td>
                            <td>
                                <button onClick={() => openEditModal(e)}>✏️</button>
                                <button onClick={() => deleteRow(e.immatricule)}>🗑️</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

    {/*-----------------------------------MOADAL-------------------------------------------------------*/}
        {showModal && (
            <div style={modalOverlayStyle}>
                <div style={modalStyle}>
                    <h3>{editingId ? "Modifier enseignant": "Ajouter un enseignant"}</h3>
                    
                    <form onSubmit={handleSubmit}>
                        <input 
                            placeholder="Immatricule"
                            value={form.immatricule}
                            onChange={(e) => setForm({...form,immatricule: e.target.value })}
                            disabled={editingId ? true : false}
                            required
                        />

                        <input 
                            placeholder="Nom"
                            value={form.nom}
                            onChange={(e) => setForm({...form,nom: e.target.value })}
                        />

                        <input 
                            placeholder="Diplôme"
                            value={form.diplome}
                            onChange={(e) => setForm({...form,diplome: e.target.value })}
                        />

                        <select 
                            value={form.disponibilite}
                            onChange={(e) => setForm({...form,disponibilite: e.target.value })}
                        >
                            <option value="dispo">dispo</option>
                            <option value="occupe">occupe</option>
                        </select>

                        <input 
                            placeholder="Téléphone"
                            value={form.telephone}
                            onChange={(e) => setForm({...form,telephone: e.target.value })}
                        />

                        <button type="submit" style={{marginRight:10}}>
                            {editingId ? "Modifier" : "Ajouter"}
                        </button>

                        <button type="button" onClick={() => setShowModal(false)}>Annuler</button>
                    </form>
                </div>
            </div>
        )}
        </div>
    )
}

{/*-------------------------------------Style MODAL------------------------------------------------------*/}
const modalOverlayStyle = {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.4)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000
};

const modalStyle = {
    background: "white",
    padding: 20,
    borderRadius: 8,
    width: "350px",
    boxShadow: "0 5px 10px rgba(0, 0, 0, 0.3)"
};
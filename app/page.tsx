'use client';

import { useChat } from 'ai/react';
import { useState, useEffect } from 'react';

interface Note {
  key: string;
  value: string;
  timestamp: string;
}

interface Script {
  id: string;
  name: string;
  content: string;
  trigger: string; // e.g. "after_qualification", "when_interest_high"
}

const defaultScripts: Script[] = [
  {
    id: '1',
    name: 'Qualification',
    content: 'Pour mieux vous accompagner, pouvez-vous me dire ce qui vous intéresse le plus et votre budget approximatif ?',
    trigger: 'early_conversation'
  },
  {
    id: '2',
    name: 'Pitch principal',
    content: 'Basé sur ce que vous m\'avez dit, voici notre offre adaptée : [adaptez ici selon les notes]. Qu\'en pensez-vous ?',
    trigger: 'after_qualification'
  },
  {
    id: '3',
    name: 'Closing',
    content: 'Vous semblez intéressé(e). Souhaitez-vous qu\'on passe à l\'étape suivante maintenant ?',
    trigger: 'high_interest'
  }
];

export default function Home() {
  const { messages, input, handleInputChange, handleSubmit, isLoading, append } = useChat({
    api: '/api/chat',
    body: {
      // on peut passer notes ici si besoin
    },
  });

  const [notes, setNotes] = useState<Note[]>([]);
  const [scripts, setScripts] = useState<Script[]>(defaultScripts);
  const [newScript, setNewScript] = useState({ name: '', content: '', trigger: '' });
  const [activeTab, setActiveTab] = useState<'chat' | 'notes' | 'scripts'>('chat');

  useEffect(() => {
    const savedNotes = localStorage.getItem('prospectNotes');
    if (savedNotes) setNotes(JSON.parse(savedNotes));
    const savedScripts = localStorage.getItem('scripts');
    if (savedScripts) setScripts(JSON.parse(savedScripts));
  }, []);

  useEffect(() => {
    localStorage.setItem('prospectNotes', JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    localStorage.setItem('scripts', JSON.stringify(scripts));
  }, [scripts]);

  // Extraire notes depuis les messages (simple parsing ou via tool, mais ici client-side mock)
  const extractNotes = (msg: string) => {
    // En prod, l'API peut renvoyer des notes structurées
    const lower = msg.toLowerCase();
    if (lower.includes('je m\'appelle') || lower.includes('mon nom est')) {
      const match = msg.match(/(?:je m'appelle|mon nom est)\s+(\w+)/i);
      if (match) addNote('nom', match[1]);
    }
    if (lower.includes('budget') || lower.includes('€') || lower.includes('euros')) {
      addNote('budget_mention', 'Oui');
    }
    if (lower.includes('intéressé') || lower.includes('oui')) {
      addNote('interest', 'high');
    }
  };

  const addNote = (key: string, value: string) => {
    setNotes(prev => {
      const existing = prev.find(n => n.key === key);
      if (existing) {
        return prev.map(n => n.key === key ? { ...n, value, timestamp: new Date().toISOString() } : n);
      }
      return [...prev, { key, value, timestamp: new Date().toISOString() }];
    });
  };

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      extractNotes(input);
      handleSubmit(e);
    }
  };

  const sendAdaptedScript = (script: Script) => {
    // Adapter le script avec les notes
    let adapted = script.content;
    notes.forEach(note => {
      adapted = adapted.replace(new RegExp(`\\[${note.key}\\]`, 'gi'), note.value);
    });
    append({ role: 'assistant', content: `**Script adapté (${script.name}) :** ${adapted}` });
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="w-80 bg-white border-r p-4 flex flex-col">
        <h1 className="text-xl font-bold mb-4">Inflow AI Chat</h1>
        <div className="flex space-x-2 mb-4">
          <button onClick={() => setActiveTab('chat')} className={`px-3 py-1 rounded ${activeTab === 'chat' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}>Chat</button>
          <button onClick={() => setActiveTab('notes')} className={`px-3 py-1 rounded ${activeTab === 'notes' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}>Notes</button>
          <button onClick={() => setActiveTab('scripts')} className={`px-3 py-1 rounded ${activeTab === 'scripts' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}>Scripts</button>
        </div>

        {activeTab === 'notes' && (
          <div className="flex-1 overflow-auto">
            <h2 className="font-semibold mb-2">Infos prospect</h2>
            {notes.length === 0 && <p className="text-gray-500">Aucune note encore. Le chat en extraira.</p>}
            {notes.map((note, i) => (
              <div key={i} className="mb-2 p-2 bg-gray-100 rounded">
                <strong>{note.key}:</strong> {note.value}
                <div className="text-xs text-gray-500">{new Date(note.timestamp).toLocaleString()}</div>
              </div>
            ))}
            <button onClick={() => setNotes([])} className="mt-2 text-red-500 text-sm">Effacer notes</button>
          </div>
        )}

        {activeTab === 'scripts' && (
          <div className="flex-1 overflow-auto">
            <h2 className="font-semibold mb-2">Scripts</h2>
            {scripts.map(s => (
              <div key={s.id} className="mb-3 p-2 border rounded">
                <div className="font-medium">{s.name} <span className="text-xs text-gray-500">({s.trigger})</span></div>
                <p className="text-sm my-1">{s.content}</p>
                <button onClick={() => sendAdaptedScript(s)} className="text-blue-500 text-sm">Envoyer adapté</button>
              </div>
            ))}
            <div className="mt-4">
              <input placeholder="Nom" value={newScript.name} onChange={e => setNewScript({...newScript, name: e.target.value})} className="w-full mb-1 p-1 border" />
              <textarea placeholder="Contenu" value={newScript.content} onChange={e => setNewScript({...newScript, content: e.target.value})} className="w-full mb-1 p-1 border" rows={3} />
              <input placeholder="Trigger" value={newScript.trigger} onChange={e => setNewScript({...newScript, trigger: e.target.value})} className="w-full mb-1 p-1 border" />
              <button onClick={() => {
                if (newScript.name && newScript.content) {
                  setScripts([...scripts, { id: Date.now().toString(), ...newScript }]);
                  setNewScript({ name: '', content: '', trigger: '' });
                }
              }} className="bg-green-500 text-white px-2 py-1 rounded text-sm">Ajouter script</button>
            </div>
          </div>
        )}

        {activeTab === 'chat' && (
          <div className="text-sm text-gray-600">
            <p>Chat principal à droite.</p>
            <p className="mt-2">L'IA note les infos automatiquement.</p>
            <p>Utilisez les scripts au bon moment.</p>
          </div>
        )}
      </div>

      {/* Main Chat */}
      <div className="flex-1 flex flex-col">
        <div className="flex-1 overflow-auto p-4 space-y-4">
          {messages.map(m => (
            <div key={m.id} className={`p-3 rounded-lg max-w-2xl ${m.role === 'user' ? 'bg-blue-100 ml-auto' : 'bg-white border'}`}>
              <strong>{m.role === 'user' ? 'Vous' : 'IA'}:</strong> {m.content}
            </div>
          ))}
          {isLoading && <div className="text-gray-500">IA réfléchit...</div>}
        </div>
        <form onSubmit={handleChatSubmit} className="p-4 border-t bg-white">
          <div className="flex">
            <input
              value={input}
              onChange={handleInputChange}
              placeholder="Message au prospect..."
              className="flex-1 p-2 border rounded-l"
            />
            <button type="submit" disabled={isLoading} className="bg-blue-500 text-white px-4 rounded-r">
              Envoyer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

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
  trigger: string;
}

const defaultScripts: Script[] = [
  {
    id: '1',
    name: 'Welcome nouveau sub',
    content: 'Heyyy [nom] 😘 Merci pour l\'abo ! Tu viens d\'où ? Dis-moi ce qui te fait le plus kiffer ici 😏',
    trigger: 'new_sub'
  },
  {
    id: '2',
    name: 'Tease / Rapport',
    content: 'Mmm t\'es chaud ce soir... J\'ai un truc bien sale qui pourrait te plaire. Tu veux que je te montre ? 😈',
    trigger: 'engagement_high'
  },
  {
    id: '3',
    name: 'PPV Pitch',
    content: 'J\'ai fait une vidéo exclusive juste pour les fans comme toi... 5min, bien détaillée. Ça te dit ? [prix] 👀',
    trigger: 'after_tease'
  },
  {
    id: '4',
    name: 'Custom offer',
    content: 'Tu veux un custom spécial pour toi ? Dis-moi exactement ce que tu veux que je fasse et je te fais un prix 😍',
    trigger: 'custom_request'
  },
  {
    id: '5',
    name: 'Tip / Upsell',
    content: 'T\'es trop mignon... Un petit tip et je te sors un truc encore plus hot maintenant 😘',
    trigger: 'high_interest'
  },
  {
    id: '6',
    name: 'Retention',
    content: 'Hey [nom], tu me manques... T\'es toujours là ? J\'ai pensé à toi aujourd\'hui 😏',
    trigger: 'reengagement'
  }
];

export default function Home() {
  const { messages, input, handleInputChange, handleSubmit, isLoading, append } = useChat({
    api: '/api/chat',
  });

  const [notes, setNotes] = useState<Note[]>([]);
  const [scripts, setScripts] = useState<Script[]>(defaultScripts);
  const [newScript, setNewScript] = useState({ name: '', content: '', trigger: '' });
  const [activeTab, setActiveTab] = useState<'chat' | 'notes' | 'scripts'>('chat');

  useEffect(() => {
    const savedNotes = localStorage.getItem('fanNotes');
    if (savedNotes) setNotes(JSON.parse(savedNotes));
    const savedScripts = localStorage.getItem('ofScripts');
    if (savedScripts) setScripts(JSON.parse(savedScripts));
  }, []);

  useEffect(() => {
    localStorage.setItem('fanNotes', JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    localStorage.setItem('ofScripts', JSON.stringify(scripts));
  }, [scripts]);

  const extractNotes = (msg: string) => {
    const lower = msg.toLowerCase();
    if (lower.includes('je m\'appelle') || lower.includes('mon nom') || lower.includes('je suis')) {
      const match = msg.match(/(?:je m'appelle|mon nom est|je suis)\s+(\w+)/i);
      if (match) addNote('nom', match[1]);
    }
    if (lower.includes('ans') || lower.includes('age') || /\d+\s*ans/.test(lower)) {
      const ageMatch = msg.match(/(\d+)\s*ans/i);
      if (ageMatch) addNote('age', ageMatch[1]);
    }
    if (lower.includes('j\'habite') || lower.includes('de ') || lower.includes('paris') || lower.includes('france')) {
      addNote('localisation', 'mentionnée');
    }
    if (lower.includes('kiff') || lower.includes('aime') || lower.includes('préfère') || lower.includes('hot')) {
      addNote('preferences', 'exprimées');
    }
    if (lower.includes('tip') || lower.includes('ppv') || lower.includes('acheter') || lower.includes('€')) {
      addNote('spending_signal', 'positif');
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
    let adapted = script.content;
    notes.forEach(note => {
      adapted = adapted.replace(new RegExp(`\\[${note.key}\\]`, 'gi'), note.value);
    });
    append({ role: 'assistant', content: `**Script adapté (${script.name}) :** ${adapted}` });
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <div className="w-80 bg-white border-r p-4 flex flex-col">
        <h1 className="text-xl font-bold mb-4">OF Chatter AI</h1>
        <p className="text-xs text-gray-500 mb-4">Remplace un chatter OnlyFans + notes Infloww</p>
        <div className="flex space-x-2 mb-4">
          <button onClick={() => setActiveTab('chat')} className={`px-3 py-1 rounded ${activeTab === 'chat' ? 'bg-pink-500 text-white' : 'bg-gray-200'}`}>Chat</button>
          <button onClick={() => setActiveTab('notes')} className={`px-3 py-1 rounded ${activeTab === 'notes' ? 'bg-pink-500 text-white' : 'bg-gray-200'}`}>Notes Fan</button>
          <button onClick={() => setActiveTab('scripts')} className={`px-3 py-1 rounded ${activeTab === 'scripts' ? 'bg-pink-500 text-white' : 'bg-gray-200'}`}>Scripts</button>
        </div>

        {activeTab === 'notes' && (
          <div className="flex-1 overflow-auto">
            <h2 className="font-semibold mb-2">Infos Fan (pour Infloww)</h2>
            {notes.length === 0 && <p className="text-gray-500">Aucune note. L'IA et le chat les extrairont.</p>}
            {notes.map((note, i) => (
              <div key={i} className="mb-2 p-2 bg-pink-50 rounded">
                <strong>{note.key}:</strong> {note.value}
                <div className="text-xs text-gray-500">{new Date(note.timestamp).toLocaleString()}</div>
              </div>
            ))}
            <button onClick={() => setNotes([])} className="mt-2 text-red-500 text-sm">Effacer notes</button>
          </div>
        )}

        {activeTab === 'scripts' && (
          <div className="flex-1 overflow-auto">
            <h2 className="font-semibold mb-2">Scripts OF</h2>
            {scripts.map(s => (
              <div key={s.id} className="mb-3 p-2 border rounded">
                <div className="font-medium">{s.name} <span className="text-xs text-gray-500">({s.trigger})</span></div>
                <p className="text-sm my-1">{s.content}</p>
                <button onClick={() => sendAdaptedScript(s)} className="text-pink-500 text-sm">Envoyer adapté</button>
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
              }} className="bg-pink-500 text-white px-2 py-1 rounded text-sm">Ajouter script</button>
            </div>
          </div>
        )}

        {activeTab === 'chat' && (
          <div className="text-sm text-gray-600">
            <p>Chat avec le fan à droite.</p>
            <p className="mt-2">L'IA note les infos pour Infloww.</p>
            <p>Scripts prêts à envoyer au bon moment.</p>
          </div>
        )}
      </div>

      <div className="flex-1 flex flex-col">
        <div className="flex-1 overflow-auto p-4 space-y-4">
          {messages.map(m => (
            <div key={m.id} className={`p-3 rounded-lg max-w-2xl ${m.role === 'user' ? 'bg-blue-100 ml-auto' : 'bg-white border'}`}>
              <strong>{m.role === 'user' ? 'Fan' : 'IA Chatter'}:</strong> {m.content}
            </div>
          ))}
          {isLoading && <div className="text-gray-500">IA réfléchit...</div>}
        </div>
        <form onSubmit={handleChatSubmit} className="p-4 border-t bg-white">
          <div className="flex">
            <input
              value={input}
              onChange={handleInputChange}
              placeholder="Message du fan..."
              className="flex-1 p-2 border rounded-l"
            />
            <button type="submit" disabled={isLoading} className="bg-pink-500 text-white px-4 rounded-r">
              Envoyer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

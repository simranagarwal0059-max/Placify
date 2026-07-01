import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import PageShell from '../../components/layout/PageShell';
import {
  useGetConversationsQuery, useCreateConversationMutation, useGetMessagesQuery, useSendMessageMutation, useGetUsersQuery,
} from '../../services/api';
import { useSocket } from '../../hooks/useSocket';

const MessagesPage = () => {
  const user = useSelector((state) => state.auth.user);
  const socket = useSocket();
  const { data: convData, refetch: refetchConversations } = useGetConversationsQuery();
  const { data: usersData } = useGetUsersQuery();
  const [createConversation] = useCreateConversationMutation();
  const [sendMessage] = useSendMessageMutation();
  const [activeId, setActiveId] = useState(null);
  const [text, setText] = useState('');
  const { data: msgData, refetch: refetchMessages } = useGetMessagesQuery(activeId, { skip: !activeId });

  const conversations = convData?.data?.conversations || [];
  const messages = msgData?.data?.messages || [];
  const users = usersData?.data?.users || [];

  useEffect(() => {
    if (!socket || !activeId) return undefined;
    socket.emit('joinRoom', activeId);
    const handler = () => refetchMessages();
    socket.on('messageReceived', handler);
    return () => socket.off('messageReceived', handler);
  }, [socket, activeId, refetchMessages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() || !activeId) return;
    await sendMessage({ id: activeId, content: text });
    setText('');
    refetchMessages();
  };

  const startChat = async (participantId) => {
    const res = await createConversation({ participantId });
    const conv = res.data?.data?.conversation;
    if (conv) {
      setActiveId(conv._id);
      refetchConversations();
    }
  };

  return (
    <PageShell title="Messages" subtitle="One-to-one and group chat.">
      <div className="grid gap-4 lg:grid-cols-3">
        <aside className="rounded-3xl bg-white p-4 shadow-lg shadow-slate-200/40">
          <h2 className="text-sm font-semibold text-slate-500">Conversations</h2>
          <div className="mt-3 space-y-2">
            {conversations.map((c) => (
              <button key={c._id} type="button" onClick={() => setActiveId(c._id)} className={`w-full rounded-xl px-3 py-2 text-left text-sm ${activeId === c._id ? 'bg-indigo-50 text-indigo-700' : 'hover:bg-slate-50'}`}>
                {c.participants?.filter((p) => p._id !== user?.id).map((p) => p.name).join(', ') || 'Chat'}
              </button>
            ))}
          </div>
          <h2 className="mt-6 text-sm font-semibold text-slate-500">Start New Chat</h2>
          <div className="mt-2 space-y-1">
            {users.filter((u) => (u._id || u.id) !== user?.id).slice(0, 8).map((u) => (
              <button key={u._id || u.id} type="button" onClick={() => startChat(u._id || u.id)} className="block w-full rounded-lg px-2 py-1 text-left text-sm hover:bg-slate-50">{u.name}</button>
            ))}
          </div>
        </aside>

        <section className="rounded-3xl bg-white p-4 shadow-lg shadow-slate-200/40 lg:col-span-2">
          {!activeId ? (
            <p className="text-sm text-slate-500">Select or start a conversation.</p>
          ) : (
            <>
              <div className="h-80 space-y-2 overflow-y-auto rounded-xl border border-slate-100 p-3">
                {messages.map((m) => (
                  <div key={m._id} className={`max-w-[80%] rounded-xl px-3 py-2 text-sm ${m.sender?._id === user?.id || m.sender?.id === user?.id ? 'ml-auto bg-indigo-600 text-white' : 'bg-slate-100 text-slate-800'}`}>
                    <p className="text-xs opacity-70">{m.sender?.name}</p>
                    <p>{m.content}</p>
                  </div>
                ))}
              </div>
              <form onSubmit={handleSend} className="mt-3 flex gap-2">
                <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message..." className="flex-1 rounded-xl border px-3 py-2 text-sm outline-none focus:border-indigo-500" />
                <button type="submit" className="rounded-xl bg-slate-900 px-4 py-2 text-sm text-white">Send</button>
              </form>
            </>
          )}
        </section>
      </div>
    </PageShell>
  );
};

export default MessagesPage;

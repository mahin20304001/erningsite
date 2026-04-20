(function initRealtimeApi() {
  const cfg = window.REALTIME_CONFIG || {};
  const sb = cfg.supabase || {};
  const enabled =
    Boolean(cfg.enabled) &&
    Boolean(window.supabase) &&
    Boolean(sb.url) &&
    Boolean(sb.anonKey);

  let client = null;
  if (enabled) {
    try {
      client = window.supabase.createClient(sb.url, sb.anonKey);
    } catch (error) {
      console.error("Supabase initialization failed:", error);
    }
  }

  function normalizeEmail(email) {
    return String(email || "").trim().toLowerCase();
  }

  function buildConversationId(emailA, emailB) {
    const a = normalizeEmail(emailA);
    const b = normalizeEmail(emailB);
    return [a, b].sort().join("__");
  }

  function subscribePrivateConversation(myEmail, targetEmail, onData) {
    if (!client) return () => {};
    const conversationId = buildConversationId(myEmail, targetEmail);
    if (!conversationId || !conversationId.includes("__")) return () => {};
    const channelName = `pm-${conversationId}-${Date.now()}`;

    const fetchNow = async () => {
      const { data, error } = await client
        .from("private_messages")
        .select("id, author_name, author_email, target_email, text, photo_data, created_at_client")
        .eq("conversation_id", conversationId)
        .order("created_at_client", { ascending: true })
        .limit(250);

      if (error) {
        console.error("Supabase fetch conversation failed:", error);
        return;
      }

      const rows = (data || []).map((row) => ({
        id: row.id,
        authorName: row.author_name || "User",
        authorEmail: normalizeEmail(row.author_email),
        targetEmail: normalizeEmail(row.target_email),
        text: row.text || "",
        photoData: row.photo_data || "",
        createdAt: row.created_at_client || new Date().toISOString(),
      }));
      onData(rows);
    };

    fetchNow();

    const channel = client
      .channel(channelName)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "private_messages",
          filter: `conversation_id=eq.${conversationId}`,
        },
        () => fetchNow(),
      )
      .subscribe();

    return () => {
      try {
        client.removeChannel(channel);
      } catch {
        // ignore cleanup issues
      }
    };
  }

  function sendPrivateMessage(payload) {
    if (!client) return Promise.resolve(false);
    const authorEmail = normalizeEmail(payload.authorEmail);
    const targetEmail = normalizeEmail(payload.targetEmail);
    const conversationId = buildConversationId(authorEmail, targetEmail);
    if (!authorEmail || !targetEmail || !conversationId.includes("__")) {
      return Promise.resolve(false);
    }

    return client
      .from("private_messages")
      .insert({
        author_name: String(payload.authorName || "User"),
        author_email: authorEmail,
        target_email: targetEmail,
        text: String(payload.text || ""),
        photo_data: String(payload.photoData || ""),
        conversation_id: conversationId,
        participants: [authorEmail, targetEmail].sort(),
        created_at_client: new Date().toISOString(),
      })
      .then(({ error }) => {
        if (error) {
          console.error("Supabase send failed:", error);
          return false;
        }
        return true;
      })
      .catch((error) => {
        console.error("Supabase send failed:", error);
        return false;
      });
  }

  window.RealtimeAPI = {
    enabled: Boolean(client),
    subscribePrivateConversation,
    sendPrivateMessage,
  };
})();

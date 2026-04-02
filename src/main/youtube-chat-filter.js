const ChatFilterTag = "[YouTubeChatFilter]";

/**
 * メッセージがメンバー（または本人、モデレーター等）かどうか判定する
 */
function isNonMemberMessage(message)
{
	// バッジがあるか確認 (yt-live-chat-author-badge-renderer が子要素にあればメンバー/モデレーター)
	const badges = message.querySelector('#chat-badges');
	if (badges && badges.children.length > 0)
		return false;

	// テキストメッセージ以外のレンダラー（スパチャ, メンシ加入等）はシステムメッセージとして残す
	if (message.tagName !== 'YT-LIVE-CHAT-TEXT-MESSAGE-RENDERER')
		return false;
	
	// 非メンバー
	return true;
}

/**
 * 文字列フィルタに基づいてメッセージを除外すべきか判定する
 */
function shouldFilterByText(message)
{
	const filters = settings.chatFilters;
	if (!filters || filters.length === 0)
		return false;

	const messageElement = message.querySelector('#message');
	if (!messageElement)
		return false;

	const text = messageElement.textContent;

	for (const filter of filters)
	{
		const { type, pattern } = filter;
		try {
			switch (type)
			{
				case 'contains':
					if (text.includes(pattern))
						 return true;
					break;
				case 'startsWith':
					if (text.startsWith(pattern))
						 return true;
					break;
				case 'endsWith':
					if (text.endsWith(pattern))
						 return true;
					break;
				case 'regex':
					if (new RegExp(pattern).test(text))
						 return true;
					break;
			}
		}
		catch (e) {
			consoleError(ChatFilterTag, "Filter error:", e);
		}
	}

	return false;
}

/**
 * 新しく追加された要素をチェックして、非メンバーなら削除する
 */
function filterNewMessages(mutations)
{
	// フィルター関連の設定がないなら動かさない
	if (!settings.hideNonMembers && (!settings.chatFilters || settings.chatFilters.length === 0))
		return;

	for (const mutation of mutations)
	{
		if (mutation.type !== 'childList')
			continue;

		for (const node of mutation.addedNodes)
		{
			if (node.nodeType !== Node.ELEMENT_NODE)
				continue;

			// メッセージ要素（テキスト、スパチャ等）かチェック
			if (node.tagName === 'YT-LIVE-CHAT-TEXT-MESSAGE-RENDERER' || 
				node.tagName === 'YT-LIVE-CHAT-PAID-MESSAGE-RENDERER' || 
				node.tagName === 'YT-LIVE-CHAT-PAID-STICKER-RENDERER' ||
				node.tagName === 'YT-LIVE-CHAT-MEMBERSHIP-ITEM-RENDERER')
			{
				// メンバーシップフィルター
				if (settings.hideNonMembers && isNonMemberMessage(node))
				{
					consoleLog(ChatFilterTag, "非メンバーのメッセージを除外しました");
					node.remove();
					continue;
				}

				// 文字列フィルター (テキストメッセージのみ対象)
				if (node.tagName === 'YT-LIVE-CHAT-TEXT-MESSAGE-RENDERER' && shouldFilterByText(node))
				{
					consoleLog(ChatFilterTag, "文字列フィルタによりメッセージを除外しました");
					node.remove();
				}
			}
		}
	}
}

let chatObserver = null;

/**
 * フィルタリングの監視を開始する
 */
function setupChatFilter()
{
	if (chatObserver)
	{
		chatObserver.disconnect();
		chatObserver = null;
	}

	const chatContainer = document.querySelector('#items.yt-live-chat-item-list-renderer');
	if (!chatContainer)
	{
		// コンテナがない場合は少し待ってから再試行（initialize.jsで制御されるが念のため）
		setTimeout(setupChatFilter, 1000);
		return;
	}

	consoleLog(ChatFilterTag, "監視開始");
	chatObserver = new MutationObserver(filterNewMessages);
	chatObserver.observe(chatContainer, {
		childList: true,
		// 直下のアイテム追加のみ監視
		subtree: false 
	});

	// すでに存在する要素に対しても初回フィルタリングを適用
	const existingMessages = chatContainer.querySelectorAll('yt-live-chat-text-message-renderer');
	existingMessages.forEach(msg => {
		if (settings.hideNonMembers && isNonMemberMessage(msg))
		{
			msg.remove();
		}
		else if (shouldFilterByText(msg))
		{
			msg.remove();
		}
	});
}

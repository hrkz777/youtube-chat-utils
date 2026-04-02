// **【popup.js】**

document.addEventListener('DOMContentLoaded', () =>
{
	const maxMessagesInput = document.getElementById('maxMessages');
	const checkIntervalInput = document.getElementById('checkInterval');
	const autoAllChatCheckbox = document.getElementById('autoAllChat');
	const hideNonMembersCheckbox = document.getElementById('hideNonMembers');
	const loggingCheckbox = document.getElementById('logging');
	const saveButton = document.getElementById('saveButton');
	const statusDiv = document.getElementById('status');

	// Filter elements
	const filterTextInput = document.getElementById('filter-text');
	const filterTypeSelect = document.getElementById('filter-type');
	const addFilterBtn = document.getElementById('add-filter-btn');
	const filterList = document.getElementById('filter-list');

	let currentFilters = [];

	// フィルターリストの描画
	function renderFilterList()
	{
		filterList.innerHTML = '';
		if (currentFilters.length === 0)
		{
			const emptyMsg = document.createElement('li');
			emptyMsg.style.padding = '10px';
			emptyMsg.style.color = '#999';
			emptyMsg.textContent = chrome.i18n.getMessage("filterListEmpty") || "No filters";
			filterList.appendChild(emptyMsg);
			return;
		}

		currentFilters.forEach((filter, index) =>
		{
			const li = document.createElement('li');
			li.className = 'filter-item';
			
			const textSpan = document.createElement('span');
			textSpan.className = 'filter-item-text';
			textSpan.textContent = filter.pattern;
			textSpan.title = filter.pattern;
			
			const typeSpan = document.createElement('span');
			typeSpan.className = 'filter-item-type';
			const typeLabelKey = "filterType" + filter.type.charAt(0).toUpperCase() + filter.type.slice(1);
			typeSpan.textContent = chrome.i18n.getMessage(typeLabelKey) || filter.type;
			
			const removeBtn = document.createElement('span');
			removeBtn.className = 'remove-filter-btn';
			removeBtn.textContent = '×';
			removeBtn.onclick = () => {
				currentFilters.splice(index, 1);
				renderFilterList();
			};
			
			li.appendChild(textSpan);
			li.appendChild(typeSpan);
			li.appendChild(removeBtn);
			filterList.appendChild(li);
		});
	}

	// 初期値
	// content.jsの初期値と合わせる
	chrome.storage.sync.get(
		DEFAULT_SETTINGS,
		(items) =>
		{
			maxMessagesInput.value = items.maxMessages;
			checkIntervalInput.value = items.checkInterval;
			autoAllChatCheckbox.checked = items.autoAllChat;
			hideNonMembersCheckbox.checked = items.hideNonMembers;
			loggingCheckbox.checked = items.logging;
			currentFilters = items.chatFilters || [];
			renderFilterList();
		}
	);

	// フィルター追加
	addFilterBtn.addEventListener('click', () =>
	{
		const pattern = filterTextInput.value.trim();
		const type = filterTypeSelect.value;
		
		if (!pattern) return;

		// 正規表現のバリデーション
		if (type === 'regex')
		{
			try {
				new RegExp(pattern);
			} catch (e) {
				alert(chrome.i18n.getMessage("regexError") || "Invalid Regex");
				return;
			}
		}

		currentFilters.push({ type, pattern });
		filterTextInput.value = '';
		renderFilterList();
	});

	// 保存ボタン
	saveButton.addEventListener('click', () =>
	{
		const newMaxMessages = parseInt(maxMessagesInput.value);
		const newCheckInterval = parseInt(checkIntervalInput.value);
		const newAutoAllChat = autoAllChatCheckbox.checked;
		const newHideNonMembers = hideNonMembersCheckbox.checked;
		const newLogging = loggingCheckbox.checked;
		
		// 入力値のバリデーション
		if (isNaN(newMaxMessages) || newMaxMessages < 10 || isNaN(newCheckInterval) || newCheckInterval < 500)
		{
			const errorMessage = chrome.i18n.getMessage("saveError") || "$saveError";
			statusDiv.textContent = errorMessage;
			statusDiv.style.color = 'red';
			return;
		}

		// 設定の保存
		chrome.storage.sync.set(
		{
			maxMessages: newMaxMessages,
			checkInterval: newCheckInterval,
			autoAllChat: newAutoAllChat,
			hideNonMembers: newHideNonMembers,
			logging: newLogging,
			chatFilters: currentFilters
		},
		() =>
		{
			const successMessage = chrome.i18n.getMessage("saveSuccess") || "$saveSuccess";
			statusDiv.textContent = successMessage;
			statusDiv.style.color = 'green';
		});
	});
});
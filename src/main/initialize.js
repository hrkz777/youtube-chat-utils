(() => {
	"use strict";
		
	/**
	 * ライブチャットのDOMがロードされるのを待機し、クリーンアップ処理を開始
	 */
	function initialize()
	{
		chrome.storage.sync.get(DEFAULT_SETTINGS, (items) =>
		{
			settings = items;
			consoleLog("初期化", settings);

			setupCleaner();
			setupChatFilter();
			addReloadButton();
			
			if (settings.autoAllChat)
			{
				attemptSwitch();
			}
		});
			
		// 拡張機能の設定が変更されたときに自動で再起動する
		chrome.storage.onChanged.addListener((changes, namespace) =>
		{
			// syncストレージに変更があったか確認
			if (namespace === 'sync')
			{
				const needsCleanerRestart = changes.maxMessages || changes.checkInterval || changes.logging;
				const needsFilterRestart = changes.hideNonMembers || changes.chatFilters;
				
				// 設定を再読み込み
				chrome.storage.sync.get(DEFAULT_SETTINGS, (items) =>
				{
					settings = items;
					if (needsCleanerRestart)
					{
						consoleLog('設定変更を検出しました。クリーナーを再起動します');
						setupCleaner();
					}
					if (needsFilterRestart)
					{
						consoleLog('設定変更を検出しました。フィルターを再起動します');
						setupChatFilter();
					}
				});
			}
		});
	}

	if (document.readyState === "complete")
	{
		// 拡張機能の開始
		consoleLog("初期化開始");
		initialize();
	}
	else
	{
		window.addEventListener("load", initialize);
	}
})();
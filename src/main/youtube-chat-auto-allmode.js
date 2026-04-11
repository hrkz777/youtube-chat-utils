

const ChatAllModeTag = "[YouTubeChatAutoAllMode]";


function openDropdown()
{
	const trigger = document.querySelector("#label");
	if (!trigger)
	{
		consoleLog(ChatAllModeTag, "ドロップメニューがありません");
		return false;
	}

	consoleLog(ChatAllModeTag, "ドロップダウンを開く");
	dispatchRealClick(trigger);
	return true;
}

function findLiveAnchor()
{
	const anchors = document.querySelectorAll("#menu a.yt-simple-endpoint");

	consoleLog(ChatAllModeTag, "モード数:", anchors.length);
	// 現行の仕様上2つ目が固定で全体モード
	return anchors.length <= 1
		? null
		: anchors[1];
}

function waitAndSelectLive()
{
	consoleLog(ChatAllModeTag, "Waiting for menu appearance...");

	const observer = new MutationObserver(() => {
		const menu = document.querySelector("#menu");
		if (!menu)
			return;

		consoleLog(ChatAllModeTag, "メニューを検知しました");

		const liveAnchor = findLiveAnchor();
		if (!liveAnchor)
		{
			consoleLog(ChatAllModeTag, "全体モードが見つかりませんでした");
			return;
		}

		consoleLog(ChatAllModeTag, "全体モードをクリック");
		dispatchRealClick(liveAnchor);

		observer.disconnect();
		consoleLog(ChatAllModeTag, "Observerを切断します");
	});

	observer.observe(document.body, {
		childList: true,
		subtree: true
	});
}

function attemptSwitch(retryCount = 0)
{
	if (!openDropdown())
	{
		if (retryCount < 10)
		{
			setTimeout(() => attemptSwitch(retryCount + 1), 500);
			return;
		}
		return;
	}

	waitAndSelectLive();
}

// デフォルト設定
// 内部で利用する設定変数
let settings = DEFAULT_SETTINGS;

function consoleLog(logTag, ...args)
{
	// ログが有効かチェック
	if (!settings.logging)
		return;
	console.log(logTag, ...args);
}

function consoleError(logTag, ...args)
{
	// ログが有効かチェック
	if (!settings.logging)
		return;
	console.error(logTag, ...args);
}

// クリック処理
function dispatchRealClick(element)
{
	const opt = {
		bubbles: true,
		cancelable: true,
		composed: true,
		view: window
	};

	element.dispatchEvent(new PointerEvent("pointerdown", opt));
	element.dispatchEvent(new MouseEvent("mousedown", opt));
	element.dispatchEvent(new PointerEvent("pointerup", opt));
	element.dispatchEvent(new MouseEvent("mouseup", opt));
	element.dispatchEvent(new MouseEvent("click", opt));
}


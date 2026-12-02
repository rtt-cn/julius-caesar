// ui_locale.js — Julius Caesar 界面中文化（菜单 / 按钮 / 提示 / 日志 / 战斗信息）
// 默认中文，可在齿轮菜单里切回英文。
//
// 设计：不改 play.js / rules.js 的文本生成逻辑，只在本文件里做“显示层”翻译：
//   · 包装 on_update / on_log / action_button_imp，翻译公共 client.js 渲染出来的文本
//   · 定义 on_prompt，把服务端 rules.js 下发的提示翻成中文
//   · 齿轮菜单里加“中文界面”开关，偏好存 localStorage
// 专有名词策略：角色（Caesar/Pompeius）译成凯撒/庞培；地名、部队名、卡牌名保留原样，
// 与地图/算子/卡面上的印字保持一致。
(function () {
	"use strict"

	var KEY = "julius-caesar/ui-locale"
	// 默认中文；localStorage 存 "en" 时使用英文原版 UI
	var is_zh = localStorage.getItem(KEY) !== "en"

	var ROLE = { "Caesar": "凯撒", "Pompeius": "庞培" }
	var GOD = {
		"Apollo": "阿波罗", "Jupiter": "朱庇特", "Mars": "玛尔斯",
		"Mercury": "墨丘利", "Neptune": "涅普顿", "Pluto": "普鲁托",
		"Vulcan": "武尔坎",
	}

	function role(name) {
		return ROLE[name] || name
	}

	function card_name(name) {
		return GOD[name] || name
	}

	function esc(s) {
		return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
	}

	// ============ 静态文本 / 按钮 / 菜单 ============
	var STATIC = {
		"Columbia labels": "哥伦比亚样式标签",
		"Simple labels": "简洁标签",
		"Spread blocks": "展开算子",
		"Stack blocks": "堆叠算子",
		"Notes": "实现说明",
		"Rules": "规则书",
		"Cards": "卡牌一览",
		"Blocks": "算子一览",
		"Caesar": "凯撒",
		"Pompeius": "庞培",

		"Surprise!": "奇袭！",
		"Assign hits": "分配命中",
		"Undo": "撤销",
		"Pass": "过",
		"End card phase": "结束卡牌阶段",
		"End game turn": "结束游戏回合",
		"End deployment": "结束部署",
		"End movement phase": "结束移动阶段",
		"End levy phase": "结束征募阶段",
		"End regroup": "结束重整",
		"End navis to port": "结束移舰回港",
		"End disbanding": "结束解散",
	}

	// ============ 提示（view.prompt） ============
	var PROMPT = {
		"Play a card.": "打出一张卡牌。",
		"Discard a card.": "弃一张卡牌。",
		"Waiting for players to discard one card and play one card.": "等待双方各弃一张牌并打出一张牌。",
		"Waiting for players to play a card.": "等待双方打出卡牌。",
		"Free Deployment: You may rearrange blocks on the map.": "自由部署：你可以重新排列地图上的算子。",
		"Choose the next battle to fight!": "选择下一场战斗！",
		"Fire or pass with an army.": "选择一支军队开火或过。",
		"Fire, retreat, or pass with an army.": "选择一支军队开火、撤退或过。",
		"Retreat with an army.": "选择一支军队撤退。",
		"Apply disruption hits to reserves.": "对预备队结算击溃命中。",
		"Disband armies in excess of supply.": "解散超出补给上限的军队。",
		"You may disband armies to your levy pool.": "你可以将军队解散回征募池。",
		"Regroup: Choose an army to move.": "重整：选择一支军队移动。",
		"Move all Navis to a friendly port.": "将所有战舰移到友方港口。",
		"Select battle for surprise attack.": "选择奇袭的目标战斗。",

		"Jupiter: Choose an enemy city adjacent to a friendly city.": "朱庇特：选择一座与友方城市相邻的敌方城市。",
		"Vulcan: Choose an enemy city to suffer a volcanic eruption.": "武尔坎：选择一座遭受火山爆发的敌方城市。",
		"Pluto: Move one group. Road limits increase for attacks. No Navis movement.": "普鲁托：移动一个集群。进攻时道路上限提高。战舰不能移动。",
		"Mars: Move one group. No Navis movement.": "玛尔斯：移动一个集群。战舰不能移动。",
		"Neptune: Move only the Navis in one group.": "涅普顿：只能移动一个集群中的战舰。",
		"Mercury: Move one group three cities, or two cities and attack. No Navis movement.": "墨丘利：移动一个集群三座城市，或移动两座城市并进攻。战舰不能移动。",

		"Waiting for Caesar...": "等待凯撒……",
		"Waiting for Pompeius...": "等待庞培……",
		"Waiting for Caesar to play a card.": "等待凯撒打出卡牌。",
		"Waiting for Pompeius to play a card.": "等待庞培打出卡牌。",
		"Waiting for Caesar to discard and play a card.": "等待凯撒弃牌并出牌。",
		"Waiting for Pompeius to discard and play a card.": "等待庞培弃牌并出牌。",
	}

	var WAIT_VERB = {
		"redeploy blocks": "重新部署算子",
		"play a card": "打出卡牌",
		"move": "移动",
		"levy": "征募",
		"pick a battle": "选择战斗",
		"regroup": "重整",
		"move navis to port": "将战舰移回港口",
		"disband": "解散军队",
		"apply disruption hits": "结算击溃命中",
		"choose a combat action": "选择战斗行动",
		"apply hits": "分配命中",
		"retreat": "撤退",
	}

	// ============ 日志 ============
	var LOG = {
		"nothing.": "无。",
		"Historical Deployment": "历史初设部署",
		"Free Deployment": "自由部署",
		"Events canceled each other.": "事件互相抵消。",
		"Gods canceled each other.": "神祇牌互相抵消。",
		"Surprise attack.": "奇袭。",
		"Defending main force was eliminated.": "防守方主力被消灭。",
		"Defending reserves were disrupted.": "防守方预备队被击溃。",
		"Battlefield control changed.": "战场控制权易手。",
		"Attacking main force was eliminated.": "进攻方主力被消灭。",
		"Attacking reserves were disrupted.": "进攻方预备队被击溃。",
		"Cleopatra was captured.": "克利奥帕特拉被俘。",
		"Cleopatra went home to Alexandria.": "克利奥帕特拉返回亚历山大港。",
		"Reserves were disrupted.": "预备队被击溃。",
		"At most 2 events per hand.": "每手牌最多 2 张事件牌。",

		"Caesar won an early victory.": "凯撒取得速胜。",
		"Pompeius won an early victory.": "庞培取得速胜。",
		"Caesar won!": "凯撒获胜！",
		"Pompeius won!": "庞培获胜！",
		"The game ended in a draw.": "本局以平局结束。",
	}

	var TURN_VERB = {
		"moved": "移动",
		"levied": "征募",
		"regrouped": "重整",
		"moved to port": "移舰回港",
		"disbanded": "解散",
	}

	// 日志正文（已剥离 .h1 / > / C: 等前缀）
	function log_body(s) {
		if (LOG[s] !== undefined)
			return LOG[s]

		var m

		// 标题
		if ((m = /^Year (\d+)$/.exec(s))) return "罗马纪年 " + m[1] + " 年"
		if ((m = /^Turn (\d+) of Year (\d+)$/.exec(s))) return "罗马纪年 " + m[2] + " 年第 " + m[1] + " 回合"
		if ((m = /^Winter Turn of Year (\d+)$/.exec(s))) return "罗马纪年 " + m[1] + " 年冬季回合"
		if ((m = /^Battle Round (\d+)$/.exec(s))) return "战斗第 " + m[1] + " 轮"
		if ((m = /^Battle in #(\d+)$/.exec(s))) return "战斗：#" + m[1]
		if (ROLE[s]) return ROLE[s]

		// 出牌 / 事件
		if ((m = /^(Caesar|Pompeius) played (.+)\.$/.exec(s)))
			return role(m[1]) + "打出 " + card_name(m[2]) + "。"
		if ((m = /^Apollo copied (.+)\.$/.exec(s)))
			return "阿波罗复制了 " + card_name(m[1]) + "。"
		if ((m = /^(Apollo|Jupiter|Mars|Mercury|Neptune|Pluto|Vulcan) removed from deck\.$/.exec(s)))
			return card_name(m[1]) + "已从牌库移除。"
		if ((m = /^Jupiter reduced (.+)\.$/.exec(s)))
			return "朱庇特使 " + m[1] + " 减损。"
		if ((m = /^Vulcan struck #(\d+)!$/.exec(s)))
			return "武尔坎袭击了 #" + m[1] + "！"
		if ((m = /^Surprise attack in #(\d+)\.$/.exec(s)))
			return "在 #" + m[1] + " 发动奇袭。"
		if ((m = /^Cleopatra joined (Caesar|Pompeius)!$/.exec(s)))
			return "克利奥帕特拉加入" + role(m[1]) + "！"
		if ((m = /^(.+) joined (Caesar|Pompeius):$/.exec(s)))
			return m[1] + " 加入" + role(m[2]) + "："
		if ((m = /^(.+) was eliminated\.$/.exec(s)))
			return m[1] + " 被消灭。"
		if ((m = /^(Caesar|Pompeius) won the battle in #(\d+)!$/.exec(s)))
			return role(m[1]) + "赢得了 #" + m[2] + " 的战斗！"

		// 回合行动记录（正文只有地点编号和箭头，保持 #n 供 on_log 替换成地名）
		if ((m = /^(Caesar|Pompeius) (moved|levied|regrouped|moved to port|disbanded):$/.exec(s)))
			return role(m[1]) + TURN_VERB[m[2]] + "："
		if ((m = /^(Caesar|Pompeius) amphibious moved\.$/.exec(s)))
			return role(m[1]) + "进行了两栖移动。"
		if ((m = /^(Caesar|Pompeius) activated #(\d+)\.$/.exec(s)))
			return role(m[1]) + "激活了 #" + m[2] + "。"

		// 战斗日志（"C: ..." / "P: ..." 前缀由 on_log 处理，这里只译正文）
		if ((m = /^(.+) fired (.+)\.$/.exec(s)))
			return m[1] + " 射击 " + m[2] + "。"
		if ((m = /^(.+) passed\.$/.exec(s)))
			return m[1] + " 过。"
		if ((m = /^(.+) took a hit\.$/.exec(s)))
			return m[1] + " 承受 1 次命中。"
		if ((m = /^(.+) retreated\.$/.exec(s)))
			return m[1] + " 撤退。"

		return s
	}

	// 日志行：保留 .h1~.h5 / > / C: P: 前缀，只翻译正文
	function t_log(text) {
		var s = String(text)
		var m = /^(\.h[1-5] |>\s*|[CP]: )/.exec(s)
		if (!m)
			return log_body(s)
		return m[0] + log_body(s.slice(m[0].length))
	}

	// ============ 提示 ============
	function t_prompt(text) {
		var s = String(text)
		var m

		if (PROMPT[s] !== undefined)
			return PROMPT[s]

		// "Waiting for Caesar to move..." / "Mars: Waiting for Caesar."
		if ((m = /^(Mars|Neptune): Waiting for (Caesar|Pompeius)\.$/.exec(s)))
			return card_name(m[1]) + "：等待" + role(m[2]) + "。"
		if ((m = /^Waiting for (Caesar|Pompeius) to ([^.]+?)\.{3}$/.exec(s))) {
			var verb = WAIT_VERB[m[2]] || m[2]
			return "等待" + role(m[1]) + verb + "……"
		}
		if ((m = /^Waiting for (Caesar|Pompeius)\.{3}$/.exec(s)))
			return "等待" + role(m[1]) + "……"

		// 官方版的卡牌阶段：出牌后先确认/可撤回
		if ((m = /^You played (.+)\.$/.exec(s)))
			return "你已打出 " + card_name(m[1]) + "。"
		if ((m = /^You discarded (.+) \u2014 play a card\.$/.exec(s)))
			return "你已弃掉 " + card_name(m[1]) + " —— 请打出一张牌。"
		if ((m = /^You discarded (.+) and played (.+)\.$/.exec(s)))
			return "你已弃掉 " + card_name(m[1]) + "，并打出 " + card_name(m[2]) + "。"
		if ((m = /^(.+) and (.+) cancel each other!$/.exec(s)))
			return card_name(m[1]) + " 与 " + card_name(m[2]) + " 互相抵消！"

		if ((m = /^Free Deployment: (.*)$/.exec(s)))
			return "自由部署：" + m[1]

		// 移动 / 撤退
		if ((m = /^Move (.+) to a friendly sea or port\.$/.exec(s)))
			return "将 " + m[1] + " 移到友方海域或港口。"
		if ((m = /^Move (.+) to a friendly port\.$/.exec(s)))
			return "将 " + m[1] + " 移到友方港口。"
		if ((m = /^Move (.+)\.$/.exec(s)))
			return "移动 " + m[1] + "。"
		if ((m = /^Retreat (.+) to a friendly port\.$/.exec(s)))
			return "将 " + m[1] + " 撤退到友方港口。"
		if ((m = /^Retreat (.+)\.$/.exec(s)))
			return "撤退 " + m[1] + "。"

		if ((m = /^Mercury: Move (.+)\.$/.exec(s)))
			return "墨丘利：移动 " + m[1] + "。"
		if ((m = /^Regroup: Move (.+) to a friendly or vacant location\.$/.exec(s)))
			return "重整：将 " + m[1] + " 移到友方或空置地点。"
		if ((m = /^Jupiter: Move (.+) to your city\.$/.exec(s)))
			return "朱庇特：将 " + m[1] + " 移到你的城市。"
		if ((m = /^Apply Vulcan hits in (.+)\.$/.exec(s)))
			return "在 " + m[1] + " 结算武尔坎命中。"

		// 征募 / 移动点数
		if ((m = /^Choose an army to levy\. (\d+)\s*LP left\.$/.exec(s)))
			return "选择一支军队征募。剩余 " + m[1] + " LP。"
		if ((m = /^Choose a friendly city to levy (.+) in\.$/.exec(s)))
			return "选择一座友方城市以征募 " + m[1] + "。"
		if ((m = /^Choose an army to group or amphibious move\. (\d+)\s*MP left\.$/.exec(s)))
			return "选择一支军队进行集团或两栖移动。剩余 " + m[1] + " MP。"
		if ((m = /^Choose an army to group move\. (\d+)\s*MP left\.$/.exec(s)))
			return "选择一支军队进行集团移动。剩余 " + m[1] + " MP。"
		if ((m = /^Move all Navis to a friendly port\. (\d+) left\.$/.exec(s)))
			return "将所有战舰移到友方港口。剩余 " + m[1] + " 艘。"

		// 战斗
		if ((m = /^Assign (\d+) hits? to your armies\.$/.exec(s)))
			return "将 " + m[1] + " 次命中分配给你的军队。"

		// 未命中则保持英文原文
		return s
	}

	// ============ 战斗标题 / 战报 ============
	function t_battle_title(text) {
		var s = String(text)
		var m = /^(Caesar|Pompeius) (surprise attacks|attacks) (.+) \u2014 round (\d+) of 4$/.exec(s)
		if (!m)
			return s
		return role(m[1]) + (m[2] === "surprise attacks" ? "奇袭 " : "进攻 ") + m[3] +
			" —— 第 " + m[4] + " 轮（共 4 轮）"
	}

	function t_flash(text) {
		var s = String(text)
		var m

		if ((m = /^(.+) fired (.+) and missed\.$/.exec(s)))
			return m[1] + " 射击 " + m[2] + "，未命中。"
		if ((m = /^(.+) fired (.+) and scored 1 hit\.$/.exec(s)))
			return m[1] + " 射击 " + m[2] + "，命中 1 次。"
		if ((m = /^(.+) fired (.+) and scored (\d+) hits\.$/.exec(s)))
			return m[1] + " 射击 " + m[2] + "，命中 " + m[3] + " 次。"
		if ((m = /^(.+) fired (.+) for a total of 1 hit\.$/.exec(s)))
			return m[1] + " 射击 " + m[2] + "，共计命中 1 次。"
		if ((m = /^(.+) fired (.+) for a total of (\d+) hits\.$/.exec(s)))
			return m[1] + " 射击 " + m[2] + "，共计命中 " + m[3] + " 次。"
		if ((m = /^(.+) fired (.+)\.$/.exec(s)))
			return m[1] + " 射击 " + m[2] + "。"

		if ((m = /^Inflicted 1 hit\. Assigned (\d+)\.$/.exec(s)))
			return "造成 1 次命中。已分配 " + m[1] + " 次。"
		if ((m = /^Inflicted (\d+) hits\. Assigned (\d+)\.$/.exec(s)))
			return "造成 " + m[1] + " 次命中。已分配 " + m[2] + " 次。"
		if ((m = /^Inflicted 1 hit\.$/.exec(s)))
			return "造成 1 次命中。"
		if ((m = /^Inflicted (\d+) hits\.$/.exec(s)))
			return "造成 " + m[1] + " 次命中。"

		if ((m = /^(.+) took a hit\. (\d+) hit left\.$/.exec(s)))
			return m[1] + " 承受 1 次命中。剩余 " + m[2] + " 次命中。"
		if ((m = /^(.+) took a hit\. (\d+) hits left\.$/.exec(s)))
			return m[1] + " 承受 1 次命中。剩余 " + m[2] + " 次命中。"
		if ((m = /^(.+) took a hit\.$/.exec(s)))
			return m[1] + " 承受 1 次命中。"

		if ((m = /^(.+) passed\.$/.exec(s)))
			return m[1] + " 过。"
		if ((m = /^(.+) retreated\.$/.exec(s)))
			return m[1] + " 撤退。"
		if ((m = /^(.+) was eliminated\.$/.exec(s)))
			return m[1] + " 被消灭。"

		if (s === "Reserves were disrupted.")
			return "预备队被击溃。"
		if (s === "Cleopatra was captured.")
			return "克利奥帕特拉被俘。"

		return s
	}

	// ============ 鼠标悬停状态栏 ============
	function t_status(text) {
		var s = String(text)
		var m
		if ((m = /^Fire with (.+)$/.exec(s)))
			return "以 " + m[1] + " 开火"
		if ((m = /^Retreat with (.+)$/.exec(s)))
			return "以 " + m[1] + " 撤退"
		if ((m = /^Take hit on (.+)$/.exec(s)))
			return m[1] + " 承受命中"
		if ((m = /^Pass with (.+)$/.exec(s)))
			return m[1] + " 过"
		if (s === "Reserves")
			return "预备队"
		return s
	}

	function t_static(text) {
		return STATIC[text] !== undefined ? STATIC[text] : text
	}

	// ============ 静态 DOM ============
	function zh_text(el) {
		var orig = el.dataset.en
		if (orig === undefined) {
			orig = el.textContent.trim()
			el.dataset.en = orig
		}
		el.textContent = is_zh ? t_static(orig) : orig
	}

	function apply_static() {
		document.body.classList.toggle("ui-zh", is_zh)
		document.querySelectorAll(".role_name span").forEach(zh_text)
		document.querySelectorAll("#toolbar menu li").forEach(function (li) {
			// 语言开关本身不翻译
			if (li.querySelector("#jc_ui_zh"))
				return
			var target = li.querySelector("a") || li
			zh_text(target)
		})
		document.title = is_zh ? "尤利乌斯·凯撒" : "JULIUS CAESAR"
		document.documentElement.lang = is_zh ? "zh-CN" : "en"
		var rl = document.getElementById("jc_rules_link")
		if (rl) rl.href = is_zh ? "info/rules-zh.html" : "info/rules.html"
		var cb = document.getElementById("jc_ui_zh")
		if (cb) cb.checked = is_zh
	}

	// ============ 动态 DOM（VP / 回合 / 战斗框） ============
	function sync_dynamic() {
		if (typeof view === "undefined" || !view)
			return
		var cv = document.getElementById("caesar_vp")
		var pv = document.getElementById("pompeius_vp")
		var vp = view.vp || [ view.c_vp, view.p_vp ]
		if (cv) cv.textContent = vp[0] + (is_zh ? " 胜利点" : " VP")
		if (pv) pv.textContent = vp[1] + (is_zh ? " 胜利点" : " VP")

		var ti = document.getElementById("turn_info")
		if (ti) {
			if (view.turn < 1)
				ti.textContent = is_zh ? "罗马纪年 " + view.year + " 年" : "Year " + view.year
			else
				ti.textContent = is_zh
					? "罗马纪年 " + view.year + " 年第 " + view.turn + " 回合"
					: "Turn " + view.turn + " of Year " + view.year
		}

		if (view.battle) {
			var bh = document.getElementById("battle_header")
			var bm = document.getElementById("battle_message")
			if (bh) bh.textContent = is_zh ? t_battle_title(view.battle.title) : view.battle.title
			if (bm) bm.textContent = is_zh ? t_flash(view.battle.flash) : view.battle.flash
		}
	}

	// ============ 挂钩 ============
	// on_update：先跑原渲染，再按语言修正 VP / 回合 / 战斗框
	var orig_on_update = window.on_update
	if (typeof orig_on_update === "function") {
		window.on_update = function () {
			var r = orig_on_update.apply(this, arguments)
			try { sync_dynamic() } catch (e) { console.error(e) }
			return r
		}
	}

	// update_title：浏览器标签标题（client.js 会用 game_title 覆盖）
	var orig_update_title = window.update_title
	if (typeof orig_update_title === "function") {
		window.update_title = function () {
			var r = orig_update_title.apply(this, arguments)
			if (is_zh) {
				var mark = document.title.charAt(0) === "\u2bc8" ? "\u2bc8 " : ""
				document.title = mark + "尤利乌斯·凯撒"
			}
			return r
		}
	}

	// on_log：翻译日志正文，保留 .h3 的角色颜色
	var orig_on_log = window.on_log
	if (typeof orig_on_log === "function") {
		window.on_log = function (text, i) {
			var raw = String(text)
			if (!is_zh)
				return orig_on_log(raw, i)
			var node = orig_on_log(t_log(raw), i)
			if (/^\.h3 C/.test(raw)) node.className = "h3 C"
			else if (/^\.h3 P/.test(raw)) node.className = "h3 P"
			return node
		}
	}

	// on_prompt：哨兵。公共 client.js 检测到它会用 innerHTML 渲染，所以要转义
	window.on_prompt = function (text) {
		var s = String(text)
		return esc(is_zh ? t_prompt(s) : s)
	}

	// 行动按钮：翻译静态标签和 rules.js 下发的 pass 标签
	var orig_action_button_imp = window.action_button_imp
	if (typeof orig_action_button_imp === "function") {
		window.action_button_imp = function (action, label, callback) {
			var l = label
			if (typeof l === "string") {
				l = is_zh ? t_static(l) : l
			} else if (l === undefined && typeof view !== "undefined" && view && view.actions &&
					typeof view.actions[action] === "string") {
				l = is_zh ? t_static(view.actions[action]) : view.actions[action]
			}
			var r = orig_action_button_imp(action, l, callback)
			// 已存在的按钮原函数不会更新 innerHTML；切换语言时这里强制刷新
			if (typeof l === "string") {
				var btn = document.getElementById(action + "_button")
				if (btn && btn.innerHTML !== l)
					btn.innerHTML = l
			}
			return r
		}
	}

	// confirm：奇袭/PASS 确认框
	var orig_confirm = window.confirm
	window.confirm = function (message) {
		var s = String(message)
		if (is_zh) {
			var m = /^Are you sure that you want to PASS with (.+)\?$/.exec(s)
			if (m)
				s = "确定要让 " + m[1] + " 过吗？"
		}
		return orig_confirm.call(window, s)
	}

	// 状态栏：play.js 的 hover 处理器直接写 textContent，用 MutationObserver 兜底翻译
	function install_status_observer() {
		var el = document.getElementById("status")
		if (!el)
			return
		new MutationObserver(function () {
			if (!is_zh)
				return
			var t = el.textContent
			var tt = t_status(t)
			if (tt !== t)
				el.textContent = tt
		}).observe(el, { childList: true, characterData: true, subtree: true })
	}

	// 重新渲染日志（切换语言时）
	function rerender_log() {
		var div = document.getElementById("log")
		if (!div)
			return
		div.innerHTML = ""
		if (typeof game_log !== "undefined" && typeof update_log === "function")
			update_log(0, game_log.length)
	}

	function setup_language_switch() {
		var cb = document.getElementById("jc_ui_zh")
		if (!cb)
			return
		cb.addEventListener("change", function () {
			is_zh = cb.checked
			localStorage.setItem(KEY, is_zh ? "zh" : "en")
			apply_static()
			rerender_log()
			if (typeof on_update === "function")
				on_update()
			if (typeof update_header === "function")
				update_header()
			var st = document.getElementById("status")
			if (st) st.textContent = ""
		})
	}

	function init() {
		apply_static()
		install_status_observer()
		setup_language_switch()
		sync_dynamic()
		// 连接可能比本脚本更早完成（on_init 就绪后 client.js 立即连服务器），
		// 此时首屏提示和日志已经用英文渲染过了；这里按当前语言补渲染一次。
		if (typeof view !== "undefined" && view) {
			if (typeof update_header === "function")
				update_header()
			if (typeof on_update === "function")
				on_update()
			rerender_log()
		}
	}

	if (document.readyState === "loading")
		document.addEventListener("DOMContentLoaded", init)
	else
		init()

	// 暴露给调试 / 控制台
	window.JC_UI_LOCALE = {
		t: t_prompt,
		t_log: t_log,
		t_flash: t_flash,
		t_battle_title: t_battle_title,
		set_language: function (lang) {
			is_zh = lang !== "en"
			localStorage.setItem(KEY, is_zh ? "zh" : "en")
			init()
		},
		is_zh: function () { return is_zh },
	}
})()

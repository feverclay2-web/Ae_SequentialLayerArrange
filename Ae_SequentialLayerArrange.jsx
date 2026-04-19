/*
 * 图层首尾相接排列工具 by KL  v1.00
 * Sequential Layer Arrange Tool for After Effects
 * 
 * 功能：将当前合成中的所有图层（或选中图层），
 *       按图层顺序依次首尾相接排列。
 */
(function () {
    var SCRIPT_NAME = "图层首尾相接排列";
    var SCRIPT_VER  = "1.00";

    // ── 主函数 ─────────────────────────────────────
    // reverse: false = 正序（从上到下，图层1→2→3...）
    //          true  = 倒序（从下到上，最底层图层先排）
    function sequentialArrange(comp, useSelected, reverse) {
        var layers = [];

        if (useSelected && comp.selectedLayers.length > 1) {
            var sel = comp.selectedLayers;
            for (var i = 0; i < sel.length; i++) {
                layers.push(sel[i]);
            }
            // 按图层索引排序（从小到大 = 从上到下）
            layers.sort(function (a, b) { return a.index - b.index; });
        } else {
            for (var i = 1; i <= comp.numLayers; i++) {
                layers.push(comp.layer(i));
            }
        }

        if (layers.length < 2) {
            alert("至少需要 2 个图层才能进行排列。", SCRIPT_NAME);
            return 0;
        }

        // 倒序：反转数组，从最底层图层开始排
        if (reverse) {
            layers.reverse();
        }

        // 第一个图层保持不动，后续图层依次接在前一个图层末尾
        var prevOutPoint = layers[0].outPoint;

        for (var i = 1; i < layers.length; i++) {
            var layer = layers[i];
            // 让当前图层的 inPoint 对齐到上一个图层的 outPoint
            var offset = prevOutPoint - layer.inPoint;
            layer.startTime += offset;
            prevOutPoint = layer.outPoint;
        }

        return layers.length;
    }

    // ── UI 构建 ─────────────────────────────────────
    function buildUI(thisObj) {
        var win = (thisObj instanceof Panel) 
            ? thisObj 
            : new Window("dialog", SCRIPT_NAME + " v" + SCRIPT_VER, undefined, { resizeable: true });

        win.orientation = "column";
        win.alignChildren = ["fill", "top"];
        win.spacing = 8;
        win.margins = 12;

        // 标题
        var titleGrp = win.add("group");
        titleGrp.alignment = ["center", "top"];
        var titleTxt = titleGrp.add("statictext", undefined, "📐  " + SCRIPT_NAME);
        try {
            titleTxt.graphics.font = ScriptUI.newFont("Arial", "Bold", 13);
        } catch (e) {}

        // 分隔线
        var sep1 = win.add("panel");
        sep1.alignment = ["fill", "center"];
        sep1.preferredSize = [0, 2];

        // 说明文字
        var infoTxt = win.add("statictext", undefined, 
            "将图层按顺序首尾相接排列。\n第一个图层位置不变，后续图层依次紧跟前一图层末尾。",
            { multiline: true });
        infoTxt.preferredSize = [260, 40];

        // 分隔线
        var sep2 = win.add("panel");
        sep2.alignment = ["fill", "center"];
        sep2.preferredSize = [0, 2];

        // 图层范围选择
        var rangeGrp = win.add("group");
        rangeGrp.orientation = "column";
        rangeGrp.alignChildren = ["left", "center"];
        rangeGrp.spacing = 4;

        var rbAll = rangeGrp.add("radiobutton", undefined, "所有图层");
        var rbSel = rangeGrp.add("radiobutton", undefined, "仅选中图层");
        rbAll.value = true;

        // 分隔线
        var sep2b = win.add("panel");
        sep2b.alignment = ["fill", "center"];
        sep2b.preferredSize = [0, 2];

        // 排列顺序选择
        var orderGrp = win.add("group");
        orderGrp.orientation = "column";
        orderGrp.alignChildren = ["left", "center"];
        orderGrp.spacing = 4;

        var rbForward = orderGrp.add("radiobutton", undefined, "正序（从上到下：图层1 → 2 → 3 ...）");
        var rbReverse = orderGrp.add("radiobutton", undefined, "倒序（从下到上：最底层图层先排）");
        rbForward.value = true;

        // 分隔线
        var sep3 = win.add("panel");
        sep3.alignment = ["fill", "center"];
        sep3.preferredSize = [0, 2];

        // 按钮组
        var btnGrp = win.add("group");
        btnGrp.alignment = ["center", "bottom"];
        btnGrp.spacing = 12;

        var btnRun = btnGrp.add("button", undefined, "▶  执行排列");
        btnRun.preferredSize = [130, 32];

        var btnClose;
        if (!(thisObj instanceof Panel)) {
            btnClose = btnGrp.add("button", undefined, "关闭");
            btnClose.preferredSize = [70, 32];
            btnClose.onClick = function () { win.close(); };
        }

        // ── 执行按钮事件 ──
        btnRun.onClick = function () {
            var comp = app.project.activeItem;
            if (!(comp instanceof CompItem)) {
                alert("请先打开一个合成。", SCRIPT_NAME);
                return;
            }

            app.beginUndoGroup(SCRIPT_NAME);
            try {
                var count = sequentialArrange(comp, rbSel.value, rbReverse.value);
                if (count > 0) {
                    // 调整合成时长以适应所有图层
                    var maxOut = 0;
                    for (var i = 1; i <= comp.numLayers; i++) {
                        if (comp.layer(i).outPoint > maxOut) {
                            maxOut = comp.layer(i).outPoint;
                        }
                    }
                    if (maxOut > comp.duration) {
                        comp.duration = maxOut;
                    }
                }
            } catch (e) {
                alert("执行出错：\n" + e.toString(), SCRIPT_NAME);
            }
            app.endUndoGroup();
        };

        // 显示窗口
        if (win instanceof Window) {
            win.center();
            win.show();
        } else {
            win.layout.layout(true);
        }

        return win;
    }

    buildUI(this);

})();

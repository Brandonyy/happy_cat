import { Button, Color, Graphics, Label, Node, UITransform } from 'cc';

// 超级抓喵喵（wx87db04b2d6e51de1）游戏圈 → 基础设置 → 游戏内打开
const openlink = '-SSEykJvFV3pORt5kTNpS35OvCqT-iZYTZMLuzTBKTSW_AUosEKIBCIhpX7cCoKq4sVg52JPpLBJfe32_eokyCoGAF4OeDlS338adbAvgmGfInEZslgWDjtTH0sv79DmRnrPa5D1m39eZBEaxw4WaXFzoRe3QvfkxC2iJywFV-CJ2mEz-ftbpuPqAnlwemoOlmsTmONtIJxdwvqWGb_VqQylMLKJ5Xsso2A-m5OQN295121aPeXzx4nepy0_39_pjEbc_Oq0uw7JwOgtXPuWZmxQS3Kj2XJTrJUsUDStH53MX8Otwj0J6LOh4ugFbJwPkvkQN3hPkGghgvMrKdug-Q';

interface ClubPage {
    load(options: { openlink: string }): Promise<unknown>;
    show(): Promise<unknown>;
    destroy(): void;
}

export function addGameClubButton(parent: Node) {
    const wx = window['wx'];
    if (!parent || typeof wx?.createPageManager !== 'function' || parent.getChildByName('gameClub')) return;

    const node = new Node('gameClub');
    node.layer = parent.layer;
    parent.addChild(node);
    node.addComponent(UITransform).setContentSize(112, 108);
    drawClubIcon(node);
    const button = node.addComponent(Button);
    button.transition = Button.Transition.SCALE;
    button.zoomScale = 0.94;

    let page: ClubPage | undefined;
    let opening = false;
    const release = () => {
        const current = page;
        page = undefined;
        current?.destroy();
    };
    node.once(Node.EventType.NODE_DESTROYED, release);
    node.on(Button.EventType.CLICK, async () => {
        if (opening) return;
        opening = true;
        try {
            if (!page) {
                page = wx.createPageManager();
                await page.load({ openlink });
            }
            if (node.isValid && node.activeInHierarchy && page) await page.show();
        } catch (error) {
            release();
            if (node.isValid && node.activeInHierarchy) {
                console.warn('游戏圈打开失败', error);
                wx.showToast({ title: '游戏圈暂时无法打开，请稍后再试', icon: 'none' });
            }
        } finally {
            opening = false;
        }
    });
}

function drawClubIcon(node: Node) {
    const ink = new Color(89, 53, 33);
    const g = node.addComponent(Graphics);
    // 猫耳对话框，预留底部给标题。
    g.lineJoin = Graphics.LineJoin.ROUND;
    g.moveTo(-40, 2);
    g.lineTo(-40, 44);
    g.quadraticCurveTo(-40, 55, -30, 49);
    g.lineTo(-17, 40);
    g.lineTo(17, 40);
    g.lineTo(30, 49);
    g.quadraticCurveTo(40, 55, 40, 44);
    g.lineTo(40, 2);
    g.quadraticCurveTo(40, -10, 28, -10);
    g.lineTo(0, -10);
    g.lineTo(-16, -21);
    g.lineTo(-15, -10);
    g.lineTo(-28, -10);
    g.quadraticCurveTo(-40, -10, -40, 2);
    g.close();
    g.strokeColor = Color.WHITE;
    g.lineWidth = 10;
    g.stroke();
    g.fillColor = new Color(255, 196, 94);
    g.fill();
    g.strokeColor = ink;
    g.lineWidth = 4;
    g.stroke();
    g.fillColor = ink;
    for (const x of [-19, 0, 19]) {
        g.circle(x, 15, 5);
        g.fill();
    }

    const title = new Node('title');
    title.layer = node.layer;
    node.addChild(title);
    title.setPosition(0, -36);
    const label = title.addComponent(Label);
    label.fontSize = 31;
    label.lineHeight = 36;
    label.isBold = true;
    label.enableOutline = true;
    label.outlineColor = ink;
    label.outlineWidth = 4;
    label.string = '游戏圈';
}

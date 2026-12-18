import os
import random
import tkinter as tk
from PIL import Image, ImageTk

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

cats_data = [
    {"file": "a.jpg", "name": "白猫", "rarity": "N", "weight": 30},
    {"file": "b.jpg", "name": "ラグドール", "rarity": "SSR", "weight": 10},
    {"file": "c.jpg", "name": "三毛猫", "rarity": "SR", "weight": 15},
    {"file": "d.jpg", "name": "シャム", "rarity": "SR", "weight": 15},
    {"file": "e.jpg", "name": "キジトラ", "rarity": "N", "weight": 30},
]

shop_data = [
    {"file": "ハチワレ 猫.png", "name": "ハチワレ猫", "price": 20},
    {"file": "猫 キジトラ.png", "name": "キジトラ猫", "price": 30},
    {"file": "三毛猫.png", "name": "三毛猫", "price": 40},
    {"file": "黒猫.png", "name": "黒猫", "price": 50},
    {"file": "シャム猫.png", "name": "シャム猫", "price": 60},
    {"file": "白猫.png", "name": "リボン白猫", "price": 80},
]

RARITY_COLORS = {
    "N": "#5C4033",
    "SR": "#E67E22",
    "SSR": "#E91E63",
}

BG_COLOR = "#FFF8E7"
TEXT_COLOR = "#5C4033"
BTN_COLOR = "#FF85A1"

collected_cats = set()
owned_items = set()
coins = 0


def find_image_path(filename):
    """スペースの種類や拡張子の違いを無視してフォルダ内から画像を探す"""
    direct = os.path.join(BASE_DIR, filename)
    if os.path.exists(direct):
        return direct

    clean_target = os.path.splitext(filename)[0].replace(" ", "").replace(" ", "").lower()
    keywords = [clean_target]
    if "hachiware" in clean_target or "ハチワレ" in clean_target:
        keywords.extend(["hachiware", "ハチワレ"])
    if "kijitora" in clean_target or "キジトラ" in clean_target:
        keywords.extend(["kijitora", "キジトラ"])

    for f in os.listdir(BASE_DIR):
        clean_f = f.replace(" ", "").replace(" ", "").lower()
        if clean_f.endswith((".png", ".jpg", ".jpeg", ".webp")):
            for kw in keywords:
                if kw in clean_f:
                    return os.path.join(BASE_DIR, f)

    return None

def load_resized_image(filename, size):
    image_path = find_image_path(filename)
    if image_path is None:
        raise FileNotFoundError(filename)

    img = Image.open(image_path).convert("RGBA")
    bg = Image.new("RGBA", img.size, (255, 255, 255, 255))
    bg.paste(img, (0, 0), img)
    img = bg.convert("RGB")
    img = img.resize(size)
    return ImageTk.PhotoImage(img)

def update_coin_label():
    coin_label.config(text=f"🪙 現在のコイン：{coins} コイン")

def draw_gacha():
    weights = [cat["weight"] for cat in cats_data]
    chosen_cat = random.choices(cats_data, weights=weights, k=1)[0]

    photo = load_resized_image(chosen_cat["file"], (250, 250))
    image_label.config(image=photo, bg="white", width=0, height=0)
    image_label.photo = photo

    rarity = chosen_cat["rarity"]
    color = RARITY_COLORS[rarity]

    if rarity == "SSR":
        msg = f'✨【{rarity}】「{chosen_cat["name"]}」が当たりました！✨'
    else:
        msg = f'【{rarity}】「{chosen_cat["name"]}」が当たりました！'

    result_label.config(text=msg, fg=color)
    collected_cats.add(chosen_cat["name"])

def open_minigame():
    game_win = tk.Toplevel(root)
    game_win.title("動く猫キャッチゲーム")
    game_win.geometry("480x440")
    game_win.configure(bg=BG_COLOR)

    state = {"playing": False, "time_left": 10, "count": 0, "move_id": None}

    tk.Label(
        game_win,
        text="🎮 動く猫キャッチゲーム",
        font=("メイリオ", 15, "bold"),
        bg=BG_COLOR,
        fg=TEXT_COLOR,
    ).pack(pady=(12, 2))

    info_label = tk.Label(
        game_win,
        text="10秒間に動く猫をすばやくタッチしてコインを稼ごう！\n（1回キャッチで 5 コイン）",
        font=("メイリオ", 10, "bold"),
        bg=BG_COLOR,
        fg=TEXT_COLOR,
    )
    info_label.pack(pady=2)

    status_label = tk.Label(
        game_win,
        text="のこり 10 秒 ｜ キャッチ：0 回",
        font=("メイリオ", 12, "bold"),
        bg=BG_COLOR,
        fg="#D2691E",
    )
    status_label.pack(pady=6)
    area = tk.Frame(game_win, bg="#FFF0D6", width=420, height=240, relief="groove", bd=2)
    area.pack(pady=6)
    area.pack_propagate(False)

    try:
        cat_photo = load_resized_image("三毛猫イラスト.png", (75, 75))
        cat_btn = tk.Button(
            area,
            image=cat_photo,
            bg="#FFF0D6",
            activebackground="#FFF0D6",
            bd=0,
            cursor="hand2",
        )
        cat_btn.photo = cat_photo
    except Exception:
        cat_btn = tk.Button(
            area,
            text="🐱",
            font=("メイリオ", 24),
            bg=BTN_COLOR,
            fg="white",
            bd=0,
        )

    def update_status():
        status_label.config(
            text=f"のこり {state['time_left']} 秒 ｜ キャッチ：{state['count']} 回"
        )

    def move_cat():
        if not state["playing"] or not game_win.winfo_exists():
            return
        x = random.randint(10, 330)
        y = random.randint(10, 150)
        cat_btn.place(x=x, y=y)
        state["move_id"] = game_win.after(1000, move_cat)

    def catch_cat():
        if not state["playing"]:
            return
        state["count"] += 1
        update_status()
        if state["move_id"] is not None:
            game_win.after_cancel(state["move_id"])
        move_cat()

    cat_btn.config(command=catch_cat)

    def countdown():
        global coins
        if not game_win.winfo_exists():
            return
        if state["time_left"] > 0:
            state["time_left"] -= 1
            update_status()
            game_win.after(1000, countdown)
        else:
            state["playing"] = False
            if state["move_id"] is not None:
                game_win.after_cancel(state["move_id"])
            cat_btn.place_forget()
            earned = state["count"] * 5
            coins += earned
            update_coin_label()
            start_btn.config(state="normal", text="もう一回あそぶ")
            info_label.config(
                text=f"🎉 結果：{state['count']} 回キャッチ！\n＋{earned} コイン ゲットしました！",
                fg="#E91E63",
            )

    def start_game():
        state["playing"] = True
        state["time_left"] = 10
        state["count"] = 0
        info_label.config(
            text="スタート！逃げる猫をタップしよう！",
            fg=TEXT_COLOR,
        )
        update_status()
        start_btn.config(state="disabled")
        move_cat()
        game_win.after(1000, countdown)

    start_btn = tk.Button(
        game_win,
        text="ゲームスタート！",
        font=("メイリオ", 12, "bold"),
        bg="#81C784",
        fg="white",
        activebackground="#66BB6A",
        activeforeground="white",
        padx=16,
        pady=6,
        command=start_game,
    )
    start_btn.pack(pady=8)

def open_zukan():
    zukan_win = tk.Toplevel(root)
    zukan_win.title("猫図鑑")
    zukan_win.geometry("620x480")
    zukan_win.configure(bg=BG_COLOR)

    count = len(collected_cats)
    total = len(cats_data)
    header_text = f"📖 集めた猫図鑑（{count} / {total} 種類）"
    if count == total:
        header_text += "\n🎉 コンプリートおめでとう！ 🎉"

    header = tk.Label(
        zukan_win,
        text=header_text,
        font=("メイリオ", 14, "bold"),
        bg=BG_COLOR,
        fg=TEXT_COLOR,
    )
    header.pack(pady=12)

    grid_frame = tk.Frame(zukan_win, bg=BG_COLOR)
    grid_frame.pack(pady=5)

    zukan_win.photos = []

    for index, cat in enumerate(cats_data):
        row = index // 3
        col = index % 3

        card = tk.Frame(grid_frame, bg="#FFF0D6", padx=12, pady=10)
        card.grid(row=row, column=col, padx=10, pady=10)

        if cat["name"] in collected_cats:
            photo = load_resized_image(cat["file"], (110, 110))
            zukan_win.photos.append(photo)

            pic_label = tk.Label(card, image=photo, bg="white")
            pic_label.pack()

            rarity = cat["rarity"]
            name_text = f"[{rarity}] {cat['name']}"
            label_color = RARITY_COLORS[rarity]
        else:
            pic_label = tk.Label(
                card,
                text="？",
                font=("メイリオ", 28, "bold"),
                bg="#FFE4E1",
                fg=TEXT_COLOR,
                width=5,
                height=2,
            )
            pic_label.pack()
            name_text = "？？？"
            label_color = TEXT_COLOR

        name_label = tk.Label(
            card,
            text=name_text,
            font=("メイリオ", 10, "bold"),
            bg="#FFF0D6",
            fg=label_color,
        )
        name_label.pack(pady=(6, 0))

def open_shop():
    shop_win = tk.Toplevel(root)
    shop_win.title("猫のぬいぐるみショップ")
    shop_win.geometry("660x580")
    shop_win.configure(bg=BG_COLOR)

    header = tk.Label(
        shop_win,
        text="🧸 猫のぬいぐるみショップ",
        font=("メイリオ", 15, "bold"),
        bg=BG_COLOR,
        fg=TEXT_COLOR,
    )
    header.pack(pady=(12, 4))

    shop_coin_label = tk.Label(
        shop_win,
        text=f"🪙 現在のコイン：{coins} コイン",
        font=("メイリオ", 11, "bold"),
        bg=BG_COLOR,
        fg="#D2691E",
    )
    shop_coin_label.pack(pady=(0, 6))

    msg_label = tk.Label(
        shop_win,
        text="ミニゲームで貯めたコインでぬいぐるみをゲットしよう！",
        font=("メイリオ", 10, "bold"),
        bg=BG_COLOR,
        fg=TEXT_COLOR,
    )
    msg_label.pack(pady=(0, 8))

    grid_frame = tk.Frame(shop_win, bg=BG_COLOR)
    grid_frame.pack(pady=5)

    shop_win.photos = []

    def buy_item(item, btn):
        global coins
        if item["name"] in owned_items:
            return
        if coins >= item["price"]:
            coins -= item["price"]
            owned_items.add(item["name"])
            update_coin_label()
            shop_coin_label.config(text=f"🪙 現在のコイン：{coins} コイン")
            btn.config(text="購入済み ✓", bg="#A5D6A7", state="disabled")
            msg_label.config(
                text=f"🎉 「{item['name']}」のぬいぐるみをお迎えしました！", fg="#E91E63"
            )
        else:
            short = item["price"] - coins
            msg_label.config(
                text=f"あと {short} コイン足りません！ミニゲームで貯めよう",
                fg="#E67E22",
            )

    for index, item in enumerate(shop_data):
        row = index // 3
        col = index % 3

        card = tk.Frame(grid_frame, bg="#FFF0D6", padx=12, pady=10)
        card.grid(row=row, column=col, padx=10, pady=10)

        try:
            photo = load_resized_image(item["file"], (110, 110))
            shop_win.photos.append(photo)
            pic_label = tk.Label(card, image=photo, bg="white")
            pic_label.pack()
        except Exception as e:
            pic_label = tk.Label(
                card,
                text="画像なし",
                font=("メイリオ", 10, "bold"),
                bg="#FFE4E1",
                fg="#E91E63",
                width=12,
                height=5,
            )
            pic_label.pack()
            print(f"読み込めなかったファイル: {item['file']} / エラー: {e}")

        name_label = tk.Label(
            card,
            text=item["name"],
            font=("メイリオ", 10, "bold"),
            bg="#FFF0D6",
            fg=TEXT_COLOR,
        )
        name_label.pack(pady=(5, 2))

        if item["name"] in owned_items:
            buy_btn = tk.Button(
                card,
                text="購入済み ✓",
                font=("メイリオ", 9, "bold"),
                bg="#A5D6A7",
                fg="white",
                width=12,
                state="disabled",
            )
        else:
            buy_btn = tk.Button(
                card,
                text=f"{item['price']} コインで買う",
                font=("メイリオ", 9, "bold"),
                bg=BTN_COLOR,
                fg="white",
                activebackground="#FF5C8A",
                activeforeground="white",
                width=12,
            )
            buy_btn.config(command=lambda it=item, b=buy_btn: buy_item(it, b))

        buy_btn.pack(pady=(2, 0))

root = tk.Tk()
root.title("猫ガチャガチャゲーム")
root.geometry("600x630")
root.configure(bg=BG_COLOR)

title = tk.Label(
    root,
    text="🐾 猫ガチャガチャ 🐾",
    font=("メイリオ", 20, "bold"),
    bg=BG_COLOR,
    fg=TEXT_COLOR,
)
title.pack(pady=(15, 4))

coin_label = tk.Label(
    root,
    text=f"🪙 現在のコイン：{coins} コイン",
    font=("メイリオ", 11, "bold"),
    bg=BG_COLOR,
    fg="#D2691E",
)
coin_label.pack(pady=(0, 8))

image_label = tk.Label(root, bg="#FFE4E1", width=32, height=15)
image_label.pack(pady=8)

result_label = tk.Label(
    root,
    text="ボタンを押してガチャを引こう！",
    font=("メイリオ", 12, "bold"),
    bg=BG_COLOR,
    fg=TEXT_COLOR,
)
result_label.pack(pady=10)

btn_frame = tk.Frame(root, bg=BG_COLOR)
btn_frame.pack(pady=10)

gacha_button = tk.Button(
    btn_frame,
    text="ガチャを引く！",
    font=("メイリオ", 12, "bold"),
    bg=BTN_COLOR,
    fg="white",
    activebackground="#FF5C8A",
    activeforeground="white",
    padx=10,
    pady=6,
    command=draw_gacha,
)
gacha_button.pack(side="left", padx=5)

minigame_button = tk.Button(
    btn_frame,
    text="🎮 ミニゲーム",
    font=("メイリオ", 12, "bold"),
    bg="#81C784",
    fg="white",
    activebackground="#66BB6A",
    activeforeground="white",
    padx=10,
    pady=6,
    command=open_minigame,
)
minigame_button.pack(side="left", padx=5)

zukan_button = tk.Button(
    btn_frame,
    text="📖 図鑑",
    font=("メイリオ", 12, "bold"),
    bg="#FFB347",
    fg="white",
    activebackground="#FFA07A",
    activeforeground="white",
    padx=10,
    pady=6,
    command=open_zukan,
)
zukan_button.pack(side="left", padx=5)

shop_button = tk.Button(
    btn_frame,
    text="🧸 ショップ",
    font=("メイリオ", 12, "bold"),
    bg="#A2D2FF",
    fg="white",
    activebackground="#74B9FF",
    activeforeground="white",
    padx=10,
    pady=6,
    command=open_shop,
)
shop_button.pack(side="left", padx=5)

root.mainloop()
let inventory = [];
let selectedItemId = null;
let inputPin = "";
const CORRECT_PIN = "2580";
let basementUnlocked = false;
let verandaBoxUnlocked = false;
let closetUnlocked = false;
function setMessage(text) {
  document.getElementById("message-box").textContent = text;
}

function renderInventory() {
  const list = document.getElementById("item-list");
  list.innerHTML = "";

  if (inventory.length === 0) {
    list.textContent = "なし";
    return;
  }

  inventory.forEach(function (item) {
    const slot = document.createElement("div");
    slot.className = "item-slot";
    if (selectedItemId === item.id) {
      slot.classList.add("selected");
    }

    if (item.img) {
      const img = document.createElement("img");
      img.src = item.img;
      img.alt = item.name;
      slot.appendChild(img);
    }

    const label = document.createElement("span");
    label.textContent = item.name;
    slot.appendChild(label);

    slot.addEventListener("click", function () {
      if (item.id === "pin_memo") {
        openItemModal("📄 " + item.name, item.desc, item.img);
        setMessage("暗号メモを見返した。玄関の暗証番号は『2580』だ！");
        return;
      }

      if (selectedItemId === item.id) {
        selectedItemId = null;
        setMessage("「" + item.name + "」の選択を解除した。");
      } else {
        selectedItemId = item.id;
        setMessage("「" + item.name + "」を手に持った！使いたい場所をクリックしよう。");
        slot.animate(
          [
            { transform: "scale(1)" },
            { transform: "scale(1.15)" },
            { transform: "scale(1)" }
          ],
          { duration: 250 }
        );
      }
      renderInventory();
    });

    list.appendChild(slot);
  });
}

function openItemModal(title, desc, imgSrc) {
  document.getElementById("item-modal-title").textContent = title;
  document.getElementById("item-modal-desc").textContent = desc;

  const modalImg = document.getElementById("item-modal-img");
  if (imgSrc) {
    modalImg.src = imgSrc;
    modalImg.style.display = "block";
  } else {
    modalImg.style.display = "none";
  }

  document.getElementById("item-modal").style.display = "flex";
}

function acquireItem(id, icon, name, desc, imgSrc) {
  if (inventory.some(function (i) { return i.id === id; })) return;

  inventory.push({ id: id, icon: icon, name: name, desc: desc, img: imgSrc });
  renderInventory();

  openItemModal(icon + " 「" + name + "」を入手！", desc, imgSrc);
}

function closeItemModal() {
  document.getElementById("item-modal").style.display = "none";
}

function goFloor(floorId) {
  const roomView = document.getElementById("room-view");
  const title = document.getElementById("floor-title");
  const nav = document.getElementById("top-nav-bar");

  document.querySelectorAll(".scene").forEach(function (s) {
    s.classList.remove("active");
  });

  if (floorId === 0) {
    roomView.className = "floor-entrance";
    document.getElementById("scene-entrance").classList.add("active");
    title.textContent = "【1F：玄関】";
    nav.innerHTML =
      '<button type="button" class="nav-btn" onclick="goFloor(6)">◀ 左のトイレへ</button>' +
      '<button type="button" class="nav-btn" onclick="checkDoor()">🔐 玄関ドア（脱出）</button>' +
      '<button type="button" class="nav-btn" onclick="goFloor(1)">奥のリビング・キッチンへ ▶</button>';
    setMessage("玄関に戻ってきた。右のドアの4桁ロックを解除すれば外へ出られる。");
  } else if (floorId === 6) {
    roomView.className = "floor-toilet";
    document.getElementById("scene-toilet").classList.add("active");
    title.textContent = "【1F：トイレ】";
    nav.innerHTML = '<button type="button" class="nav-btn" onclick="goFloor(0)">◀ 玄関へ戻る</button>';
    setMessage("清潔感のあるモダンなトイレだ。");
  } else if (floorId === 1) {
    roomView.className = "floor-1";
    document.getElementById("scene-1f").classList.add("active");
    title.textContent = "【1F：リビング・キッチン】";
    nav.innerHTML =
      '<button type="button" class="nav-btn" onclick="goFloor(0)">◀ 玄関へ戻る</button>' +
      '<button type="button" class="nav-btn" onclick="goFloor(3)">奥の廊下へ進む ▶</button>';
    setMessage("広々としたリビングとキッチンだ。奥に廊下が見える。");
  } else if (floorId === 3) {
    roomView.className = "floor-hallway-window";
    document.getElementById("scene-hallway-window").classList.add("active");
    title.textContent = "【1F：奥の廊下】";
    nav.innerHTML =
      '<button type="button" class="nav-btn" onclick="goFloor(1)">◀ リビングへ戻る</button>' +
      '<button type="button" class="nav-btn" onclick="goFloor(31)">地下室の扉前へ</button>' +
      '<button type="button" class="nav-btn" onclick="goFloor(4)">洗面所へ</button>' +
      '<button type="button" class="nav-btn" onclick="goFloor(2)">2階へ上がる ▲</button>';
    setMessage("光が差し込む廊下だ。地下室の扉、洗面所、2階への階段に分かれている。");
  } else if (floorId === 31) {
    roomView.className = "floor-hallway";
    document.getElementById("scene-hallway").classList.add("active");
    title.textContent = "【1F：地下室の扉前】";
    nav.innerHTML = '<button type="button" class="nav-btn" onclick="goFloor(3)">◀ 廊下へ戻る</button>';
    setMessage("地下室へ続く白い扉がある。");
  } else if (floorId === 4) {
    roomView.className = "floor-washroom";
    document.getElementById("scene-washroom").classList.add("active");
    title.textContent = "【1F：洗面所・洗濯室】";
    nav.innerHTML =
      '<button type="button" class="nav-btn" onclick="goFloor(3)">◀ 廊下へ戻る</button>' +
      '<button type="button" class="nav-btn" onclick="goFloor(5)">お風呂場へ ▶</button>';
    setMessage("洗面台と洗濯機が並んでいる。");
  } else if (floorId === 5) {
    roomView.className = "floor-bath";
    document.getElementById("scene-bath").classList.add("active");
    title.textContent = "【1F：お風呂場】";
    nav.innerHTML = '<button type="button" class="nav-btn" onclick="goFloor(4)">◀ 洗面所へ戻る</button>';
    setMessage("ゆったりしたシステムバスだ。");
  } else if (floorId === 2) {
    roomView.className = "floor-2f-hallway";
    document.getElementById("scene-2f-hallway").classList.add("active");
    title.textContent = "【2F：廊下】";
    nav.innerHTML =
      '<button type="button" class="nav-btn" onclick="goFloor(3)">▼ 1階へ降りる</button>' +
      '<button type="button" class="nav-btn" onclick="goFloor(21)">寝室へ</button>' +
      '<button type="button" class="nav-btn" onclick="goFloor(22)">ベランダへ</button>' +
      '<button type="button" class="nav-btn" onclick="goFloor(23)">個室へ</button>';
    setMessage("2階の廊下に出た。左に寝室、正面にベランダ、右に個室がある。");
  } else if (floorId === 21) {
    roomView.className = "floor-2f-bedroom";
    document.getElementById("scene-2f-bedroom").classList.add("active");
    title.textContent = "【2F：寝室】";
    nav.innerHTML = '<button type="button" class="nav-btn" onclick="goFloor(2)">◀ 2F廊下へ戻る</button>';
    setMessage("落ち着いた雰囲気の寝室だ。大きなベッドのクッションが気になる。");
  } else if (floorId === 22) {
    roomView.className = "floor-2f-veranda";
    document.getElementById("scene-2f-veranda").classList.add("active");
    title.textContent = "【2F：ベランダ】";
    nav.innerHTML = '<button type="button" class="nav-btn" onclick="goFloor(2)">◀ 2F廊下へ戻る</button>';
    setMessage("見晴らしの良いベランダだ。植木鉢の横にネジ止めされた収納木箱がある。");
  } else if (floorId === 23) {
    roomView.className = "floor-2f-private";
    document.getElementById("scene-2f-private").classList.add("active");
    title.textContent = "【2F：個室】";
    nav.innerHTML = '<button type="button" class="nav-btn" onclick="goFloor(2)">◀ 2F廊下へ戻る</button>';
    setMessage("白いデスクと収納ボックスがある個室だ。");
  } else if (floorId === 99) {
    roomView.className = "floor-b1";
    document.getElementById("scene-b1").classList.add("active");
    title.textContent = "【B1F：地下室】";
    nav.innerHTML = '<button type="button" class="nav-btn" onclick="goFloor(31)">▲ 階段で1階へ戻る</button>';
    setMessage("ひんやりとした地下室だ。大きな収納棚に段ボール箱が積まれている。");
  }
}

function checkBed() {
  const cushion = document.getElementById("bed-cushion-obstacle");
  const droppedKey = document.getElementById("dropped-basement-key");
  if (!cushion) return;

  setMessage("クッションをどかした！下に古い銀のカギが隠れていた！");
  const anim = cushion.animate(
    [
      { transform: "translateX(10px)" },
      { transform: "translateX(-10px)" },
      { transform: "translateX(0px)" }
    ],
    { duration: 200, iterations: 2 }
  );
  anim.onfinish = function () {
    cushion.remove();
    droppedKey.style.display = "block";
    droppedKey.animate(
      [
        { transform: "scale(0.8)" },
        { transform: "scale(1.15)" },
        { transform: "scale(1)" }
      ],
      { duration: 300 }
    );
  };
}

function pickBasementKey() {
  const droppedKey = document.getElementById("dropped-basement-key");
  const anim = droppedKey.animate(
    [
      { transform: "scale(1)" },
      { transform: "scale(1.3)" },
      { transform: "scale(1)" }
    ],
    { duration: 250 }
  );
  anim.onfinish = function () {
    droppedKey.remove();
    acquireItem(
      "basement_key",
      "🔑",
      "地下室のカギ",
      "2F寝室のクッションの下に隠されていた銀のカギ。1F奥の白い扉に使えそうだ。",
      "鍵.png"
    );
    setMessage("「地下室のカギ」を手に入れた！持ち物欄で選択して地下室の扉に使おう。");
  };
}

function checkBasementDoor() {
  const doorEl = document.getElementById("b1-door-hotspot");

  if (basementUnlocked) {
    goFloor(99);
    return;
  }

  if (selectedItemId === "basement_key") {
    basementUnlocked = true;
    selectedItemId = null;
    renderInventory();
    document.getElementById("b1-door-status").textContent = "地下室への白い扉（開いている・クリックで入る）";
    setMessage("ガチャリ！「地下室のカギ」で扉のロックが外れた！もう一度クリックして地下室へ降りよう。");
    doorEl.animate(
      [
        { transform: "scale(1)" },
        { transform: "scale(1.06)" },
        { transform: "scale(1)" }
      ],
      { duration: 350 }
    );
  } else {
    setMessage("カギがかかっていて開かない。持ち物欄で「地下室のカギ」を選んでからクリックしよう。");
    doorEl.animate(
      [
        { transform: "translateX(10px)" },
        { transform: "translateX(-10px)" },
        { transform: "translateX(0px)" }
      ],
      { duration: 200, iterations: 2 }
    );
  }
}

function checkB1Shelf() {
  const boxObstacle = document.getElementById("b1-box-obstacle");
  const droppedDriver = document.getElementById("dropped-screwdriver");
  if (!boxObstacle) return;

  setMessage("収納棚の段ボール箱をどかした！奥から「マイナスドライバー」が出てきた！");
  const anim = boxObstacle.animate(
    [
      { transform: "translateX(10px)" },
      { transform: "translateX(-10px)" },
      { transform: "translateX(0px)" }
    ],
    { duration: 200, iterations: 2 }
  );
  anim.onfinish = function () {
    boxObstacle.remove();
    droppedDriver.style.display = "block";
    droppedDriver.animate(
      [
        { transform: "scale(0.8)" },
        { transform: "scale(1.15)" },
        { transform: "scale(1)" }
      ],
      { duration: 300 }
    );
  };
}

function pickScrewdriver() {
  const droppedDriver = document.getElementById("dropped-screwdriver");
  const anim = droppedDriver.animate(
    [
      { transform: "scale(1)" },
      { transform: "scale(1.3)" },
      { transform: "scale(1)" }
    ],
    { duration: 250 }
  );
  anim.onfinish = function () {
    droppedDriver.remove();
    acquireItem(
      "screwdriver",
      "🪛",
      "マイナスドライバー",
      "地下室の段ボール箱の奥から見つけたマイナスドライバー。ネジ止めされた場所に使えそうだ。",
      "マイナスドライバー.png"
    );
    setMessage("「マイナスドライバー」を手に入れた！ネジで止められている場所を探そう。");
  };
}

function checkVerandaPots() {
  const boxEl = document.getElementById("veranda-screw-box");

  if (verandaBoxUnlocked) {
    setMessage("ネジを外して開けた木箱の中はもう空っぽだ。");
    return;
  }

  if (selectedItemId === "screwdriver") {
    verandaBoxUnlocked = true;
    selectedItemId = null;
    renderInventory();
    document.getElementById("veranda-box-status").textContent = "📂 収納木箱（開いている）";
    boxEl.animate(
      [
        { transform: "scale(1)" },
        { transform: "scale(1.1)" },
        { transform: "scale(1)" }
      ],
      { duration: 350 }
    );
    acquireItem(
      "card_key",
      "💳",
      "セキュリティカード",
      "ネジ止めされた木箱の中から見つけたICカードキー。2F個室の収納ボックスに使えそうだ。",
      "セキュリティカード.png"
    );
    setMessage("マイナスドライバーでネジを外し、「セキュリティカード」を手に入れた！");
  } else {
    setMessage("フタがしっかりとネジで固定されている。「マイナスドライバー」があれば開けられそうだ！");
    boxEl.animate(
      [
        { transform: "translateX(10px)" },
        { transform: "translateX(-10px)" },
        { transform: "translateX(0px)" }
      ],
      { duration: 200, iterations: 2 }
    );
  }
}

function checkCloset() {
  const boxEl = document.getElementById("private-closet-hotspot");

  if (closetUnlocked) {
    openItemModal(
      "📄 暗号メモ",
      "収納ボックスの中から出てきたメモ。『玄関スマートロック 暗証番号：2580』と書かれている！",
      "暗証番号.png"
    );
    setMessage("ボックスはすでに開いている。メモには『玄関スマートロック 暗証番号：2580』と書かれている。");
    return;
  }

  if (selectedItemId === "card_key") {
    closetUnlocked = true;
    selectedItemId = null;
    renderInventory();
    document.getElementById("closet-status").textContent = "📂 白い収納ボックス（開いている）";
    boxEl.animate(
      [
        { transform: "scale(1)" },
        { transform: "scale(1.1)" },
        { transform: "scale(1)" }
      ],
      { duration: 350 }
    );
    acquireItem(
      "pin_memo",
      "📄",
      "暗号メモ",
      "収納ボックスの中から出てきたメモ。『玄関スマートロック 暗証番号：2580』と書かれている！",
      "暗証番号.png"
    );
    setMessage("セキュリティカードでボックスが開き、「暗号メモ」を手に入れた！1F玄関へ戻ろう！");
  } else {
    setMessage("電子ロックがかかっている。「セキュリティカード」を持ち物欄で選択してからタッチしよう。");
    boxEl.animate(
      [
        { transform: "translateX(10px)" },
        { transform: "translateX(-10px)" },
        { transform: "translateX(0px)" }
      ],
      { duration: 200, iterations: 2 }
    );
  }
}

function checkDoor() {
  inputPin = "";
  updatePinDisplay();
  document.getElementById("keypad-modal").style.display = "flex";
}

function closeKeypad() {
  document.getElementById("keypad-modal").style.display = "none";
}

function updatePinDisplay() {
  const padded = inputPin.padEnd(4, "-");
  document.getElementById("pin-display").textContent = padded;
}

function pressKey(num) {
  if (inputPin.length >= 4) return;
  inputPin += num;
  updatePinDisplay();

  if (inputPin.length === 4) {
    if (inputPin === CORRECT_PIN) {
      closeKeypad();
      document.getElementById("clear-screen").style.display = "flex";
    } else {
      setMessage("ピピッ！暗証番号が違うようだ…（ヒント：2F個室の収納ボックス）");
      const box = document.querySelector("#keypad-modal .modal-box");
      box.animate(
        [
          { transform: "translateX(10px)" },
          { transform: "translateX(-10px)" },
          { transform: "translateX(0px)" }
        ],
        { duration: 200, iterations: 2 }
      );
      setTimeout(function () {
        inputPin = "";
        updatePinDisplay();
      }, 400);
    }
  }
}

function clearPin() {
  inputPin = "";
  updatePinDisplay();
}

function checkShoeBox() { setMessage("靴箱の中には綺麗なスニーカーが並んでいる。特に怪しいものはない。"); }
function checkToiletMirror() { setMessage("間接照明が綺麗な鏡だ。裏には何も隠されていない。"); }
function checkToiletRemote() { setMessage("壁のリモコンは正常に動いている。"); }
function checkToiletBowl() { setMessage("ピカピカに掃除されている。"); }
function checkToiletPaper() { setMessage("予備のトイレットペーパーがあるだけだ。"); }
function checkSofaTable() { setMessage("ローテーブルの上に雑誌が置かれている。特に手がかりはなさそうだ。"); }
function checkKitchen() { setMessage("キッチンの戸棚には食器が整然と並んでいる。"); }
function checkHallwayWindow() { setMessage("窓の外は静かな住宅街だ。ここからは出られそうにない。"); }
function checkWashStand() { setMessage("洗面台の鏡も棚の中も綺麗に片付いている。"); }
function checkWashingMachine() { setMessage("洗濯機の中は空っぽだ。"); }
function checkBathTub() { setMessage("バスタブにお湯は張られていない。"); }
function checkBathShelf() { setMessage("シャンプーやボディソープが並んでいる。"); }
function checkBathTowel() { setMessage("ふわふわの白いタオルが掛かっている。"); }
function checkBedPlant() { setMessage("元気な観葉植物だ。鉢の下にも何もない。"); }
function checkSideTable() { setMessage("サイドテーブルのメモに『大事なカギは枕元のクッションの下へ』と書かれている！"); }
function checkBedCloset() { setMessage("クローゼットには洋服が掛かっている。"); }
function checkVerandaView() { setMessage("2階のベランダからは飛び降りられそうにない。玄関から出よう。"); }
function checkVerandaChair() { setMessage("ベランダ用の折りたたみチェアだ。"); }
function checkPrivateDesk() { setMessage("白いデスクの上にはノートパソコンが置かれている。"); }
function checkPrivateChair() { setMessage("丸い鏡とシンプルなチェアだ。"); }
function checkBookshelf() { setMessage("インテリア雑誌が並んでいる。"); }
function checkB1ArtAndPlants() { setMessage("モダンな絵画と観葉植物が飾られている。特に仕掛けはないようだ。"); }
function checkB1Clock() { setMessage("壁掛け時計は正確な時刻を指している。"); }
function checkB1WorkDesk() { setMessage("作業デスクの上にミシンが置かれている。"); }
function checkB1CenterTable() { setMessage("小さな木製テーブルと椅子だ。"); }
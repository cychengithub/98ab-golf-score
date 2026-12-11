# 98AB 高球隊｜線上計分與差點自動計算系統

依「內湖科技園區發展協會高爾夫球聯誼會 差點及成績計算表（991016 制定）」自動計算：
- 只需輸入 **總桿**，自動算出 **淨桿**、**名次（含同淨桿低差點優先與 BB 標記）**、**四級距差桿調整（0–9 / 10–19 / 20–28 / 29–36）** 與 **賽後新差點**。
- 支援 **DGX Spark / Linux / Docker 伺服器多人同步儲存**（寫入 `data/golf_state.json`），也相容 **GitHub Pages 純靜態網頁模式**。

---

## 一、在 DGX Spark 上啟動（推薦使用 Docker）

```bash
# 1. 下載專案（或從您的 GitHub 倉庫 clone）
git clone https://github.com/cychengithub/98ab-golf-score.git
cd 98ab-golf-score

# 2. 啟動服務（背景執行，自動在 Port 3080 開放）
docker compose up -d --build
```

啟動後，同一區網或透過 Tailscale / Cloudflare Tunnel 連線到：
- `http://<DGX-Spark-IP>:3080`

所有輸入的成績會自動儲存在 `./data/golf_state.json`，不會因為容器重啟而遺失。

### 不使用 Docker，直接用 Node.js 啟動
```bash
node server.js
# 或指定其他 Port：
PORT=8080 node server.js
```

---

## 二、日後如何更新程式

```bash
cd 98ab-golf-score
git pull
docker compose up -d --build
```
（`data/golf_state.json` 已加入 `.gitignore`，更新程式時不會覆蓋球隊最新成績。）

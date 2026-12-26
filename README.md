# PDD Kit 動手實驗室：TypeScript 與 LemmaScript

不換語言，也能證明程式符合規則。這個實驗室帶你在一般的 TypeScript 裡寫規格，用 [LemmaScript](https://github.com/githubnext/pdd-kit/blob/main/packages/core/docs/proof-backends.md) 轉換成 Lean，再由 Lean 檢查證明。

- **5 個步驟**，約 30 分鐘，不含安裝時間。
- **每個步驟都有一個 commit 和一個 tag**，隨時可以切換過去動手做，或直接看結果。
- 不需要學過 Lean。證明檔可以直接複製，重點放在寫規格與判讀結果。

> 這是社群製作的繁體中文教材，和 GitHub Next、Microsoft Research 沒有隸屬關係。[PDD Kit](https://github.com/githubnext/pdd-kit) 是研究原型，更新很快。本實驗室以 0.0.18 版實測，日期為 2026-12-26。

## 你會學到

- 用 `//@ requires` 與 `//@ ensures` 替 TypeScript 函式寫規格。
- 分辨 `NO PROOF`、`UNPROVEN` 與 `proven` 三種狀態。
- 證明失敗時，判斷是程式、規格還是證明有問題。
- 證明多個函式組合之後的結果。

## 開始之前

### 需要準備

| 項目 | 說明 |
| --- | --- |
| 作業系統 | macOS、Linux 或 Windows |
| [Node.js](https://nodejs.org) | 24 版。測試直接執行 `.ts` 檔案，不需要另外編譯 |
| Git | 2.23 以上，才有 `git switch` |
| 磁碟空間 | 約 4.5 GB，用於 Lean 與數學函式庫 |

### 安裝

**請提早安裝。** 第一次要下載 Lean 與 Mathlib，實測約 14 分鐘，時間依網路速度而定。

1. 安裝 PDD Kit 0.0.18。`--minimal` 表示只安裝指令，不修改任何 AI 代理人的設定。

   ```sh
   curl -fsSL https://raw.githubusercontent.com/githubnext/pdd-kit/main/scripts/install.sh | bash -s -- --version 0.0.18 --minimal
   ```

   Windows PowerShell：

   ```powershell
   & ([scriptblock]::Create((irm https://raw.githubusercontent.com/githubnext/pdd-kit/main/scripts/install.ps1))) -Version 0.0.18 -Minimal
   ```

2. 開啟新的終端機，下載這個 repo，並在裡面安裝 LemmaScript：

   ```sh
   git clone https://github.com/doggy8088/pdd-kit-lab-typescript.git
   cd pdd-kit-lab-typescript
   pdd-kit tool lemmascript install
   ```

   `install` 會在專案裡建立 `.lake/`，連結到已經下載的數學函式庫，所以**每一份 clone 都要在 repo 的資料夾裡執行一次**。這個資料夾不會加入 Git。

## 快速開始

```sh
git switch --detach step-0-start
eval "$(pdd-kit tool env)"
node --test test/shipping.test.ts
```

看到兩個測試通過，就可以開始了。`eval "$(pdd-kit tool env)"` 讓目前的終端機找到 `lsc` 等工具，**每次開啟新的終端機都要執行一次**。

## 切換步驟

每個步驟都是一個 commit，也都有一個 tag。**某一步的 tag，就是那一步完成後的樣子。**

| 你想做的事 | 指令 |
| --- | --- |
| 列出全部步驟 | `git tag -n1` |
| 看某一步完成後的結果 | `git switch --detach step-1-write-spec` |
| 從某一步開始自己做 | `git switch -c my-work step-0-start` |
| 對照自己的程式與解答 | `git diff step-1-write-spec -- src` |
| 看這一步改了什麼、為什麼 | `git show step-1-write-spec` |
| 回到最完整的版本 | `git switch main` |

如果你改過檔案，Git 會拒絕切換。先把修改收起來，再切換一次：

```sh
git stash -u
git switch --detach step-1-write-spec
```

之後用 `git stash pop` 可以取回修改。確定不要這些修改時，改用 `git switch --discard-changes --detach step-1-write-spec`。

## 步驟總覽

| Tag | 完成的內容 | 預期結果 |
| --- | --- | --- |
| **01 證明運費與結帳** | | |
| [`step-0-start`](https://github.com/doggy8088/pdd-kit-lab-typescript/tree/step-0-start) | 起點，測試全部通過的運費函式 | 2 個測試通過 |
| [`step-1-write-spec`](https://github.com/doggy8088/pdd-kit-lab-typescript/tree/step-1-write-spec) | 用註解寫下規格 | NO PROOF（預期失敗） |
| [`step-2-write-proof`](https://github.com/doggy8088/pdd-kit-lab-typescript/tree/step-2-write-proof) | 寫出證明，發現程式有錯 | UNPROVEN（預期失敗） |
| [`step-3-fix-boundary`](https://github.com/doggy8088/pdd-kit-lab-typescript/tree/step-3-fix-boundary) | 修正剛好 500 元的運費 | trust account: justified<br>3 個測試通過 |
| [`step-4-add-checkout`](https://github.com/doggy8088/pdd-kit-lab-typescript/tree/step-4-add-checkout) | 加入折價券與結帳運費 | trust account: justified |

「預期失敗」的步驟是刻意停在失敗的狀態，讓你練習閱讀錯誤訊息。

## 工具怎麼運作

| 檔案 | 誰來寫 | 內容 |
| --- | --- | --- |
| `src/shipping.ts` | 你 | TypeScript 程式，以及 `//@` 開頭的規格 |
| `src/shipping.types.lean` | `lsc gen` 產生 | 函式內容的 Lean 版本 |
| `src/shipping.def.lean` | `lsc gen` 產生 | 規格的 Lean 版本 |
| `src/shipping.proof.lean` | 通常由代理人撰寫 | 證明函式符合規格 |

修改 `shipping.ts` 之後，都要重新執行 `lsc gen`，再執行 trust gate。產生的檔案不要手動修改。

## 動手實作

以下的輸出都來自實際執行，只保留與結果有關的內容。

### 單元 01：證明運費與結帳（約 30 分鐘）

規則是**滿 500 元免運，否則運費 50 元**。你會把規則寫在 TypeScript 的註解裡，讓 LemmaScript 轉換成 Lean，再由 Lean 檢查證明。TypeScript 程式本身不需要改寫成別的語言。

#### `step-0-start`：起點，測試全部通過的運費函式

切換到這一步，再開始這個單元：

```sh
git switch --detach step-0-start
```

執行：

```sh
node --test test/shipping.test.ts
```

預期結果：2 個測試通過

```text
✔ 499 元要付運費
✔ 501 元免運
```

兩個測試都通過。請先讀 `src/shipping.ts`，找出哪一個金額會算錯。

#### `step-1-write-spec`：用註解寫下規格

從 `step-0-start` 開始動手：

1. 在 `src/shipping.ts` 的函式上方，用 `//@` 開頭的註解寫規格。
2. 一條 `requires`：金額不小於 0。
3. 兩條 `ensures`：滿 500 元回傳 0，未滿 500 元回傳 50。回傳值寫成 `\result`。
4. 執行 `lsc gen --backend=lean src/shipping.ts`，把規格轉換成 Lean。
5. 執行 trust gate，查看目前的狀態。

執行：

```sh
lsc gen --backend=lean src/shipping.ts
pdd-kit tool lemmascript trust src/shipping.ts
```

預期結果：`NO PROOF`（失敗是這一步的正確結果）

```text
NO PROOF   shippingFee  src/shipping.ts  no theorem shippingFee.spec states the generated shippingFee.spec_triple: write prove_correct shippingFee in its .proof.lean
UNPROVEN   src/shipping.ts  proof shippingFee in src/shipping.ts: the tools' output holds no evidence for it
trust account: 1 problem(s): read the lines above
```

<details>
<summary>提示</summary>

`==>` 讀作「如果……就……」。例如 `//@ ensures total >= 500 ==> \result === 0`。

</details>

<details>
<summary>參考解答與說明</summary>

`src/shipping.ts`：

```diff
@@ -1,3 +1,8 @@
 // 運費規則：滿 500 元免運，否則運費 50 元。
+//@ requires total >= 0
+// 滿 500 元免運。
+//@ ensures total >= 500 ==> \result === 0
+// 未滿 500 元，運費 50 元。
+//@ ensures total < 500 ==> \result === 50
 export function shippingFee(total: number): number {
   return total > 500 ? 0 : 50;
```

`lsc gen` 產生了兩個 Lean 檔案：`shipping.types.lean` 是函式的內容，`shipping.def.lean` 是規格。trust gate 回報 `NO PROOF`，因為還沒有人證明這個函式符合規格。

[在 GitHub 上比較這一步的全部變更](https://github.com/doggy8088/pdd-kit-lab-typescript/compare/step-0-start...step-1-write-spec)

</details>

#### `step-2-write-proof`：寫出證明，發現程式有錯

從 `step-1-write-spec` 開始動手：

1. 新增 `src/shipping.proof.lean`，內容可以直接複製參考解答。
2. 執行 trust gate，看看證明能不能通過。

執行：

```sh
pdd-kit tool lemmascript trust src/shipping.ts
```

預期結果：`UNPROVEN`（失敗是這一步的正確結果）

```text
PROBLEM    Lean's audit of src/shipping.ts didn't run: lake build of its Lake package's modules exited 1: error: src/shipping.proof.lean:7:38: `grind` failed, and the audit would read the .olean files an earlier build left
UNPROVEN   src/shipping.ts  proof shippingFee in src/shipping.ts: the tools' output holds no evidence for it
UNPROVEN   src/shipping.ts  audit src/shipping.ts: the tools' output holds no evidence for it
trust account: 3 problem(s): read the lines above
```

<details>
<summary>提示</summary>

實務上，證明由代理人撰寫，你不需要讀懂每一行。重點是規格寫得對不對，以及證明有沒有通過。

</details>

<details>
<summary>參考解答與說明</summary>

`src/shipping.proof.lean`（新檔案）：

```lean
import «shipping.def»

set_option velvet.semantics.termination "total"

prove_correct shippingFee by
  velvet_vcgen [shippingFee] with (expose_names; try finish)
  all_goals (unfold Pure.shippingFee; grind)
```

證明失敗，訊息指出 `grind` 沒有成功。這次證明的寫法沒有問題，錯的是程式：剛好 500 元時，程式回傳 50，規格要求 0。

[在 GitHub 上比較這一步的全部變更](https://github.com/doggy8088/pdd-kit-lab-typescript/compare/step-1-write-spec...step-2-write-proof)

</details>

#### `step-3-fix-boundary`：修正剛好 500 元的運費

從 `step-2-write-proof` 開始動手：

1. 修改 `src/shipping.ts`，讓剛好 500 元也免運。
2. 重新執行 `lsc gen --backend=lean src/shipping.ts`。每次修改 TypeScript 之後都要做這一步。
3. 補一個測試，記錄剛好 500 元的案例。
4. 執行 trust gate 與測試。

執行：

```sh
lsc gen --backend=lean src/shipping.ts
pdd-kit tool lemmascript trust src/shipping.ts
node --test test/shipping.test.ts
```

預期結果：`trust account: justified`，接著 3 個測試通過

```text
proven     shippingFee  src/shipping.ts  «shipping.proof» proves shippingFee.spec, the generated shippingFee.spec_triple
trust account: justified

✔ 499 元要付運費
✔ 501 元免運
✔ 剛好 500 元免運
```

<details>
<summary>參考解答與說明</summary>

`test/shipping.test.ts`：

```diff
@@ -10,2 +10,6 @@
   assert.equal(shippingFee(501), 0);
 });
+
+test('剛好 500 元免運', () => {
+  assert.equal(shippingFee(500), 0);
+});
```

`src/shipping.ts`：

```diff
@@ -6,4 +6,4 @@
 //@ ensures total < 500 ==> \result === 50
 export function shippingFee(total: number): number {
-  return total > 500 ? 0 : 50;
+  return total >= 500 ? 0 : 50;
 }
```

證明檔一個字都沒改，修正程式之後就通過了。trust gate 顯示 `proven` 與 `justified`，代表沒有未證明的函式，也沒有缺少理由的假設。

[在 GitHub 上比較這一步的全部變更](https://github.com/doggy8088/pdd-kit-lab-typescript/compare/step-2-write-proof...step-3-fix-boundary)

</details>

#### `step-4-add-checkout`：加入折價券與結帳運費

從 `step-3-fix-boundary` 開始動手：

1. 新增 `payable(subtotal, coupon)`：小計扣掉折價券，最低 0 元。
2. 新增 `checkoutFee(subtotal, coupon)`：免運門檻看折抵後的金額。
3. 先替兩個函式寫規格，再寫內容。
4. 執行 `lsc gen --backend=lean src/shipping.ts`，並在證明檔加上這兩個函式的證明。
5. 執行 trust gate，確認三個函式都通過。

執行：

```sh
lsc gen --backend=lean src/shipping.ts
pdd-kit tool lemmascript trust src/shipping.ts
```

預期結果：`trust account: justified`

```text
proven     shippingFee  src/shipping.ts  «shipping.proof» proves shippingFee.spec, the generated shippingFee.spec_triple
proven     payable  src/shipping.ts  «shipping.proof» proves payable.spec, the generated payable.spec_triple
proven     checkoutFee  src/shipping.ts  «shipping.proof» proves checkoutFee.spec, the generated checkoutFee.spec_triple
trust account: justified
```

<details>
<summary>提示</summary>

`checkoutFee` 可以直接呼叫另外兩個函式：`shippingFee(payable(subtotal, coupon))`。

</details>

<details>
<summary>參考解答與說明</summary>

`src/shipping.ts`：

```diff
@@ -8,2 +8,20 @@
   return total >= 500 ? 0 : 50;
 }
+
+// 應付金額：小計扣掉折價券，最低 0 元。
+//@ requires subtotal >= 0
+//@ requires coupon >= 0
+//@ ensures coupon <= subtotal ==> \result === subtotal - coupon
+//@ ensures coupon > subtotal ==> \result === 0
+export function payable(subtotal: number, coupon: number): number {
+  return coupon <= subtotal ? subtotal - coupon : 0;
+}
+
+// 結帳運費：免運門檻看折抵後的金額。
+//@ requires subtotal >= 0
+//@ requires coupon >= 0
+//@ ensures subtotal - coupon >= 500 ==> \result === 0
+//@ ensures subtotal - coupon < 500 ==> \result === 50
+export function checkoutFee(subtotal: number, coupon: number): number {
+  return shippingFee(payable(subtotal, coupon));
+}
```

`src/shipping.proof.lean`：

```diff
@@ -6,2 +6,10 @@
   velvet_vcgen [shippingFee] with (expose_names; try finish)
   all_goals (unfold Pure.shippingFee; grind)
+
+prove_correct payable by
+  velvet_vcgen [payable] with (expose_names; try finish)
+  all_goals (unfold Pure.payable; grind)
+
+prove_correct checkoutFee by
+  velvet_vcgen [checkoutFee] with (expose_names; try finish)
+  all_goals (unfold Pure.checkoutFee Pure.shippingFee Pure.payable; grind)
```

三個函式都顯示 `proven`。`checkoutFee` 的規格直接用小計與折價券描述，讀規格的人不需要知道內部怎麼拆成函式。

[在 GitHub 上比較這一步的全部變更](https://github.com/doggy8088/pdd-kit-lab-typescript/compare/step-3-fix-boundary...step-4-add-checkout)

</details>

**試試看：忘記扣掉折價券，會發生什麼事？**

這個實驗會改壞程式。先把自己的修改 commit，或用 `git stash -u` 收起來，再切換到這一步：

```sh
git switch --detach step-4-add-checkout
```

把 `checkoutFee` 的內容改成 `return shippingFee(subtotal);`，重新產生 Lean 檔案，再執行 trust gate。

```sh
lsc gen --backend=lean src/shipping.ts && pdd-kit tool lemmascript trust src/shipping.ts
```

```text
PROBLEM    Lean's audit of src/shipping.ts didn't run: lake build of its Lake package's modules exited 1: error: src/shipping.proof.lean:15:54: Tactic `unfold` failed to unfold `Pure.payable` in, and the audit would read the .olean files an earlier build left
UNPROVEN   src/shipping.ts  proof shippingFee in src/shipping.ts: the tools' output holds no evidence for it
UNPROVEN   src/shipping.ts  proof payable in src/shipping.ts: the tools' output holds no evidence for it
UNPROVEN   src/shipping.ts  proof checkoutFee in src/shipping.ts: the tools' output holds no evidence for it
UNPROVEN   src/shipping.ts  audit src/shipping.ts: the tools' output holds no evidence for it
trust account: 5 problem(s): read the lines above
```

證明失敗。小計 500 元、折抵 100 元時，這個寫法會誤判為免運，規格不允許這種結果。

做完後執行 `git restore .`，還原這個實驗的修改。這個指令會清除所有還沒 commit 的變更，執行前先用 `git status` 確認。

## 延伸挑戰

1. 新增會員規則：會員不論金額都免運。先寫規格，再改程式。
2. 把第一條規格故意寫成 `total > 500`，看看證明會不會通過，並說明原因。
3. 替 `payable` 加一條規格：應付金額永遠不超過小計。證明不必修改也會通過嗎？
4. 請 AI 代理人完成 `step-4-add-checkout`，再用 `git diff` 對照參考解答。

## 檔案說明

| 路徑 | 內容 |
| --- | --- |
| `src/` | 程式、規格與證明，說明請見[工具怎麼運作](#工具怎麼運作) |
| `test/shipping.test.ts` | 單元測試，使用 Node.js 內建的測試工具 |
| `lakefile.lean`、`lean-toolchain`、`lake-manifest.json` | Lean 的專案設定 |
| `outputs/` | 每個步驟的實際輸出，檔名就是 tag 名稱 |
| `tools/verify-steps.mjs` | 重新驗證每個步驟的腳本 |

## 重新驗證全部步驟

```sh
node tools/verify-steps.mjs
```

腳本會在暫存資料夾裡逐一切換 tag，執行該步驟的指令，再比對結果，不會動到你的檔案。需要先完成安裝。

## 疑難排解

**找不到 `pdd-kit`**
把 `~/.local/bin` 加入 `PATH`，再開啟新的終端機。

**找不到 `lsc`**
目前的終端機還沒有執行 `eval "$(pdd-kit tool env)"`。

**已經切換到完成的步驟，trust gate 卻顯示 `UNPROVEN` 與 `the tools' output holds no evidence for it`**
這份 clone 還沒有執行過安裝，缺少 `.lake/`。在 repo 的資料夾裡執行 `pdd-kit tool lemmascript install`，已經下載的工具會直接沿用，幾秒就完成。

**修改了 TypeScript，結果卻沒有改變**
確認已經重新執行 `lsc gen --backend=lean src/shipping.ts`。

**`node --test` 無法讀取 `.ts` 檔案**
Node.js 版本太舊，請改用 24 版。

## 測試環境與限制

- 全部步驟在 macOS（Apple 晶片）實測，沒有在 Windows 或 Linux 測試。
- LemmaScript 把這裡的 `number` 轉換成 Lean 的整數（`Int`）。證明沒有涵蓋小數、`NaN` 與超過安全整數範圍的情況，金額請以整數的「元」或「分」表示。
- `requires` 是呼叫者的責任。TypeScript 執行時不會檢查它，來自外部的輸入仍然需要驗證。

## 相關實驗室

- [pdd-kit-lab-rust](https://github.com/doggy8088/pdd-kit-lab-rust)：8 個單元，從寫規格到放進 CI，建議先做這一個。
- [pdd-kit-lab-tla](https://github.com/doggy8088/pdd-kit-lab-tla)：用 TLA+ 找出重複退款，再修正真正的程式。

## 參考資料

- [PDD Kit 官方 repo](https://github.com/githubnext/pdd-kit)
- [PDD Kit：各語言的證明工具](https://github.com/githubnext/pdd-kit/blob/main/packages/core/docs/proof-backends.md)
- [Lean 官方網站](https://lean-lang.org/)

# 作品集功能候補（依教學價值排序）

這份清單是為未來那堂課準備的：〈不會寫程式，用 AI 做出國外設計師等級的互動作品集〉。排序看兩件事——對新手是否好懂、做進去會不會讓作品集立刻比較像「真的作品集」而不是一排靜態圖。本示範是靜態網站，沒有付費後端，因此標了「已做成」的項目都可以直接在這個資料夾裡點開看。

## 已做成（6 項）

1. **一排九件、主畫面放大、右側卡片**  
   價值：這就是這類網站的骨架。點選或用方向鍵，選中的畫會走到主畫面，編號與標題一起換，右側用卡片列出年份、媒材、尺寸、故事與分享。  
   來源：對應 [filatov.design](https://filatov.design/) 一排九件造型、主畫面放大、右側商品卡的做法，這裡改成展示同一位畫家的作品。

2. **試掛工作室（虛擬牆，真實尺寸 + 換框換牆色）**  
   價值：讓人理解「畫在牆上會有多大」，比只看縮圖更有感覺；也對應國外站「第二頁、自己試試看」的互動。  
   來源：[Andreas Maurer 作品集的牆上預覽／真實尺寸](https://mykhailo.koblychenko.com/websites/maurer)；[Vernissage 展場可調尺寸](https://github.com/dirkprimbs/vernissage)。換框、換牆色、日間／夜間展廳為本示範的靜態做法，對應 filatov.design/edit「把東西放到畫面裡試」，不呼叫付費影像服務。　部分自創。

3. **全螢幕放大，可看筆觸**  
   價值：看畫的人最需要的功能。滾輪或按鈕放大、拖曳移動，才看得出厚塗與筆觸。  
   來源：[2026 藝術家網站趨勢：高解析、全螢幕畫廊](https://suncoastwebstudio.com/2026-artist-website-trends-the-ultimate-guide-to-standing-out-online/)；[Squarespace 藝術作品集建議用高品質圖、作品頁看細節](https://www.squarespace.com/blog/how-to-make-an-art-portfolio-website)。

4. **單件作品分享連結（網址 hash）**  
   價值：每一件畫都有自己的網址，傳給別人會直接打開那一件。新手也容易改。  
   來源：常見畫廊深連結，例如 [Vernissage 的 `#/art/`](https://github.com/dirkprimbs/vernissage)、[Neiki Gallery 的 hash 導覽](https://socket.dev/npm/package/neiki-gallery)。

5. **深色／淺色展場模式**  
   價值：深色像夜間展廳，淺色像白天白牆；同一張畫在兩種光線下感覺不同。  
   來源：[Behance 2025 趨勢提到深色主題與個人化展示](https://www.behance.net/blog/top-creative-trends-2025)；[Maurer 作品集可在全螢幕裡切換亮室／暗室](https://mykhailo.koblychenko.com/websites/maurer)。

6. **依創作時期篩選 + 每件作品色票**  
   價值：篩選讓系列變清楚，新手以後只要在資料裡加 `period` 就能用。色票則把畫裡的顏色抽成可看的小圓點，教學時很好講「資料可以預先算好再放進網頁」。  
   篩選來源：[Squarespace 建議依媒材或主題分類](https://www.squarespace.com/blog/how-to-make-an-art-portfolio-website)；[Gesso 範本可依系列、媒材、年份篩選](https://uicookies.com/downloads/gesso/)。  
   色票來源：[Neiki Gallery 的主色萃取條](https://socket.dev/npm/package/neiki-gallery)。

另外在右側與聯絡區放了 **收藏諮詢（示範）** 按鈕與停用表單，對應 [Format / Squarespace 把作品集接到販售或諮詢](https://creativize.net/portfolio-websites-for-artists/)、[Gesso 的詢問表單](https://uicookies.com/downloads/gesso/)，僅佔位，不會送出資料。

## 建議列為後續（未做成）

7. **過程對照滑桿（草圖／完成）**  
   價值：很能說「這張畫是怎麼做成的」。本示範沒有莫奈可靠的過程圖，因此沒做，以免把不相干的圖硬湊成前後對照。  
   來源：[Behance 強調過程、迭代與說明](https://lnk.boo/blog/graphic-designer-portfolio-examples)；[Neiki 的 before/after 滑桿](https://socket.dev/npm/package/neiki-gallery)。

8. **可列印的簡歷／展覽年表**  
   價值：給畫廊或申請用。本站「關於」已有帶出處的年表，但還沒做成一頁式可列印 CV。  
   來源：[Gesso 的可列印簡歷](https://uicookies.com/downloads/gesso/)；[Squarespace 的 About / 專案頁建議](https://www.squarespace.com/blog/how-to-make-an-art-portfolio-website)。

9. **在售／已售／出借狀態**  
   價值：自己賣畫時很實用，但本示範用的是博物館藏畫，不適合標價格或「在售」。  
   來源：[Gesso 的紅點狀態](https://uicookies.com/downloads/gesso/)。

10. **密碼保護的客戶選圖冊**  
    價值：攝影師與接案常用。需要登入或密碼，超出「單一二進位靜態網站」範圍。  
    來源：[Format 的客戶選圖與交件流程](https://creativize.net/portfolio-websites-for-artists/)；[Squarespace 的密碼頁](https://creativize.net/portfolio-websites-for-artists/)。

11. **手機相機把畫貼到自己的牆上（或 AR）**  
    價值：比虛擬牆更有臨場感，但要呼叫裝置相機或 AR 套件，教學負擔較大，也較難保證每台手機都成功。  
    來源：[Maurer 的牆上實拍與 AR](https://mykhailo.koblychenko.com/websites/maurer)。

12. **3D 展間散步**  
    價值：新奇，但對新手作品集常常是裝飾大於溝通，也較難維護。  
    來源：[Vernissage 3D 展場](https://github.com/dirkprimbs/vernissage)。

13. **極簡排版、大圖、細微動態、手機優先**  
    價值：這比較像整體質感，不是單一按鈕。本示範已盡量做成「第一屏看完主體、手機可滑」，但沒有另外做成獨立開關。  
    來源：[2026 藝術家網站趨勢](https://suncoastwebstudio.com/2026-artist-website-trends-the-ultimate-guide-to-standing-out-online/)；[Awwwards 作品集強調 typography、節奏與少而準的動態](https://www.awwwards.com/websites/portfolio/)。

14. **自創：分享連結與試掛頁共用同一件作品**  
    同一條網址可以停在主畫面，也可以停在試掛區（例如 `#/studio/wheatstacks`），方便把「請看這張掛在牆上的樣子」傳給別人。　自創。

15. **電子商務結帳、訂閱製作品集平台**  
    Cargo、Format、Squarespace 本身就是這類服務，適合真的要賣畫或接案時再搬上去，不必在第一堂教學裡做金流。  
    來源：[Cargo 與 Squarespace 的比較](https://sketchabroad.com/best-portfolio-platforms-for-artists/)；[Squarespace 與 Format 2026](https://www.sparkplugin.com/blog/squarespace-vs-format)。

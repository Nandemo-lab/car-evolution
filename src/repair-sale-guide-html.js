// Form belongs only to the repair-before-sale decision guide.
export const repairSaleSection = `<section aria-labelledby="repair-sale-title"><h2 id="repair-sale-title">自分の査定・修理見積りで比較</h2><p>二つの査定は旧車ローン精算前の額を入力します。同じ旧車の残債は各案で一度だけ精算し、次の車の支払総額には足しません。代替交通費は案ごとに実見積りを入力します。修理代と修理期間の代替交通費を売却入金より前に支払う場合、支払前の現金を任意入力すると修理案の一時不足も表示します。後日払い戻し予定の保証金は先払い額から引きません。修理案の一時不足と購入に必要な現金は同じ支払を含むため足し合わせず、実際の契約日を確かめてください。該当しない費用だけ0円にし、未確認額は空欄のまま計算できません。入力値は保存・送信しません。</p>
<form id="repair-sale-form">
<label>現状の売却査定（円・残債精算前）<input name="asIsOfferYen" type="number" min="0" max="100000000" step="1" inputmode="numeric" required></label>
<label>修理後の条件付き査定（円・残債精算前）<input name="repairedOfferYen" type="number" min="0" max="100000000" step="1" inputmode="numeric" required></label>
<label>修理の支払総額（円・税込み見積り）<input name="repairYen" type="number" min="0" max="100000000" step="1" inputmode="numeric" required></label>
<label>保証会社が修理店へ直接支払う額（円・任意）<input name="confirmedWarrantyYen" type="number" min="0" max="100000000" step="1" inputmode="numeric"></label><p>保証書・修理店の明細で直接支払いが確定した場合だけ入力します。後日払い戻し予定の額や、保証対象か未確認の修理はここで差し引きません。修理費総額と自分の負担を区別します。</p>
<label>現状売却案の代替交通費（円）<input name="asIsTravelYen" type="number" min="0" max="100000000" step="1" inputmode="numeric" required></label>
<label>修理案の代替交通費（円）<input name="repairTravelYen" type="number" min="0" max="100000000" step="1" inputmode="numeric" required></label>
<label>修理代と代替交通費を支払う直前の現金（円・任意、両方を売却入金前に支払う場合）<input name="cashBeforeRepairYen" type="number" min="0" max="100000000" step="1" inputmode="numeric"></label>
<label>旧車の残債精算額（円・両案に共通）<input name="loanSettlementYen" type="number" min="0" max="100000000" step="1" inputmode="numeric" required></label>
<label>次の車の支払総額（円・諸費用込み）<input name="purchaseYen" type="number" min="1" max="100000000" step="1" inputmode="numeric" required></label>
<button type="submit">旧車の手取りと購入に必要な現金を比較</button>
</form><div id="repair-sale-result" role="status" aria-live="polite"></div><p>修理後査定は実現額を保証しません。査定条件や納車・修理の日付が違うと、比較の前提も変わります。次の車のローン借入額と利息、将来の維持費はこの比較に含みません。購入日までの入金時期は<a href="/first-year-car-cash-calendar.html">12か月の現金表</a>で別に確認してください。</p></section>
`

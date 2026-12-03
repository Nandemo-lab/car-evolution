// Honda October 2012 CR-V leather-package addition. The archived final
// specification sheet groups standard and leather weight; option-dependent
// maximum weights are not an exact leather-only configuration.
const source = 'https://www.honda.co.jp/auto-archive/cr-v/2016/webcatalog/driving/pdf/cr_v_spec.pdf#page=1'
const releaseSource = 'https://global.honda/jp/news/2012/4121011-cr-v.html'
export const phase69HondaCrv2012LeatherSpecs = {
  'cr-v:3': [
    {
      id: 'honda-201210-crv-20g-leather-ff-phase69',
      grade: '2012年10月 20G・レザーパッケージ・2.0L・FF・CVT・5人乗り（2012年改良型）',
      code: 'DBA-RM1', length: 4535, width: 1820, height: 1685,
      wheelbase: 2620, turningRadius: 5.5, seats: 5, drive: 'FF',
      powertrain: 'R20A 1.997L ガソリン・CVT',
      fuelEconomy: { cycle: 'JC08', kmPerL: 14.4 }, source, releaseSource,
      sourceTableColumn: '20G・レザーパッケージ / 2WD / DBA-RM1 / 5 / JC08 14.4 / weight omitted',
    },
    {
      id: 'honda-201210-crv-24g-leather-4wd-phase69',
      grade: '2012年10月 24G・レザーパッケージ・2.4L・4WD・5AT・5人乗り（2012年改良型）',
      code: 'DBA-RM4', length: 4535, width: 1820, height: 1685,
      wheelbase: 2620, turningRadius: 5.5, seats: 5, drive: '4WD',
      powertrain: 'K24A 2.354L ガソリン・5AT＋パドルシフト',
      fuelEconomy: { cycle: 'JC08', kmPerL: 11.6 }, source, releaseSource,
      sourceTableColumn: '24G・レザーパッケージ / 4WD / DBA-RM4 / 5 / JC08 11.6 / weight omitted',
    },
  ],
}

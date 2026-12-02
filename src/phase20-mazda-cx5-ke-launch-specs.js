// Mazda's Japanese 2012 launch release provides a seven-column specification
// matrix. These are distinct engine/drive columns, not trim-only duplicates.
// The manufacturer recall supplies the exact registration type prefixes.
const source = 'https://newsroom.mazda.com/ja/publicity/release/2012/201202/120216a.html'
const codeSource = 'https://www2.mazda.co.jp/service/recall/ima/20151203113/'
export const phase20MazdaCx5KeLaunchSpecs = {
  'cx-5:2': [
    {
      id: 'mazda-201202-cx5-ke-20s-ff',
      grade: '2012年2月 20S SKYACTIV-G 2.0・2WD（FF）・6EC-AT・5人乗り',
      code: 'DBA-KEEFW', length: 4540, width: 1840, height: 1705,
      wheelbase: 2700, seats: 5, weight: 1440, drive: 'FF',
      powertrain: 'PE-VPS 1.997L ガソリン・SKYACTIV-DRIVE 6EC-AT',
      fuelEconomy: { cycle: 'JC08', kmPerL: 16.0 },
      source, codeSource, sourceColumn: '20S / 2WD（FF） / 6EC-AT / 1440kg / JC08 16.0',
    },
    {
      id: 'mazda-201202-cx5-ke-xd-ff',
      grade: '2012年2月 XD SKYACTIV-D 2.2・2WD（FF）・6EC-AT・5人乗り',
      code: 'LDA-KE2FW', length: 4540, width: 1840, height: 1705,
      wheelbase: 2700, seats: 5, weight: 1510, drive: 'FF',
      powertrain: 'SH-VPTS 2.188L ディーゼルターボ・SKYACTIV-DRIVE 6EC-AT',
      fuelEconomy: { cycle: 'JC08', kmPerL: 18.6 },
      source, codeSource, sourceColumn: 'XD / 2WD（FF） / 6EC-AT / 1510kg / JC08 18.6',
    },
    {
      id: 'mazda-201202-cx5-ke-xd-awd',
      grade: '2012年2月 XD SKYACTIV-D 2.2・4WD・6EC-AT・5人乗り',
      code: 'LDA-KE2AW', length: 4540, width: 1840, height: 1705,
      wheelbase: 2700, seats: 5, weight: 1610, drive: '4WD',
      powertrain: 'SH-VPTS 2.188L ディーゼルターボ・SKYACTIV-DRIVE 6EC-AT',
      fuelEconomy: { cycle: 'JC08', kmPerL: 18.0 },
      source, codeSource, sourceColumn: 'XD / 4WD / 6EC-AT / 1610kg / JC08 18.0',
    },
  ],
}

// Mitsubishi's 2019-04 FINAL EDITION release identifies its exact grade,
// engine, gearbox and 4WD system. The manufacturer's own certified used-car
// listing for a 2019 registered FINAL EDITION identifies LDA-V98W and seven
// seats. Neither document fixes catalog body dimensions, mass or economy;
// do not substitute a body-style representative from the vehicle history.
const release = 'https://www.mitsubishi-motors.com/jp/newsroom/newsrelease/2019/20190424_1.html'
const certifiedCar = 'https://ucar.mitsubishi-motors.co.jp/ucar/detail/U00053899940/'

export const phase27PajeroFinalEditionSpecs = {
  'pajero:3': [
    {
      id: 'mitsubishi-201904-pajero-final-edition-v98w',
      grade: '2019年4月 FINAL EDITION・ロング・4WD・5AT・7人乗り',
      code: 'LDA-V98W', seats: 7, drive: '4WD',
      powertrain: '3.2L DOHC 4気筒コモンレール式DI-Dクリーンディーゼル・5速スポーツモードAT',
      source: release, codeSource: certifiedCar,
      sourceColumn: 'FINAL EDITION / 3.2L DI-D / 5AT / Super Select 4WD-II / 2019-04',
      sourceCondition: '型式と7人乗りは三菱認定中古車2019年登録FINAL EDITIONで照合。車体寸法・重量・燃費は両資料にないため非表示。',
    },
  ],
}

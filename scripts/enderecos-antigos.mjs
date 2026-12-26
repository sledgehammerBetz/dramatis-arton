// Até a 1.4.0 quase todas as fichas ficavam em bestiario-de-arton. A 1.5.0 separou por livro.
// Aqui os links antigos (diários, tabelas, macros) passam a abrir a ficha no compêndio novo.
const MODULO = "dramatis-arton", ANTIGO = "bestiario-de-arton";

/** Fichas da 1.0.0 que mudaram de compêndio e mantiveram o id. */
export const MUDARAM = {
  "ameacas-de-arton": `
    1Ey9Us47KlGSjdV0 1JaWcThkAJJbWpc5 1Q8jrBfdxJ1XHP3B 1VmvB7nQMIlJIuAM 1dNxWghc7aaB5zFq 20ud63GjgAhD1KFf 27MfW9PSTo8NY3Ni 2Ks3E33ZcXp215NC
    2VcwNHgL5mKi5B7r 2YbJ6ic6xumXUMP9 2mDODsItUEAJFkbt 2pkP0cRmNK8xQfuX 33RilLYHlFckfeI5 37PIlmrpkWhMwtHR 3ANaaywm4vPIs2XD 3lyRKFA5AukEcupJ
    46FZPBAcskzGvsIT 4MqUGQmXFFv9HKb1 4NPutonlfqoPJJES 4NVglJnkC6dYt7OO 4W1cowdpLQRcyjbz 4mXrRhn04uElE70K 4nQzKKBmpeFkQ3sg 4s7gPL0b7WbBaWrG
    4uZGC8lhlVM3YmZf 52lXRrEVf9xX7quM 54xwNznOdCYvPL95 5FAzXtnF0MP50mgB 5HaDTRMrSGU6Psmo 5MzuiwmastehDAlZ 5QUTD3CZL9KPHgwt 5RiPrMjnM3P1ajoG
    5a90gnZuSAxMKvkp 5i9AzQPkmAZljcgM 5jdSfZjvbjp0WXUp 5zMkjxa1nif9hiWk 6L8Y8QbOBoGWd5Lc 6SHilVskguBrTbNH 6Yt7ITBcNg9P6HO4 6gvXsLl13scO1YDH
    6y3E6mcaquqcELz2 72eHQSgAphNW0xc4 7BRNcw6Qbjpii12y 7HB2oloRHQeTptMd 7TCYQXoozkp4wGoI 7Z7W9t9Fh8gKU36j 7iyQfXXncQGywthX 7xwxWavECdd8bO6O
    8Cln6JrxGckCw9b2 8MWJNBEQBP8wdbix 8ihPBDgsEeBJP7vk 8peqJXCmwdAnVq1z 9BQfm5pMeznEOgBe 9E4AByLxjOc2WHc1 9GWawiEnWwP0eeqD 9PTidHUA2TRdBgWw
    9Sqkp5GiCdi7YJF2 9XmpEQq1koPH90JE 9bYO9905k08yCTy2 9jd3q8GotwEo7UaO 9uFqIJP8zJj2TMjr 9wEQuguRuOKELuH4 9x4r3CORfDgvML3n A3HjHSbRPJj8zLVq
    A8BL4y40mP5xwQoi AAltA5B2H7Jmhg6T AC8HAu19pFYR70rD AETlEAsvAuwY18P2 ANELsNgZjQJwiVeh AOvET2ye6IXHub2j AeGf67ymvzajJQA3 ArSsfRAFKfCjIyKc
    B5YlEdmjS4UKwUMd BD67CWrtOeyoWIgs BGrPN8UDG2slJcZh BJNsGQlpV2TOkkiJ BKz8B0JlIKvTuCmI BNaTaa9XjGHeTb25 BWxIOxk33mV0OxSG BePQjxjZfRjvYTve
    Bf2yN27P0bfvDXYU BjQzBHQA4jdhkqR9 Bw5eYwcr3mR3wqAy C0lIXgajfCOWFT9t C1SWSyYYSbECBMfW CCidUVzLpywK6kDH CL7vGYkEwTS9Q070 CNXhTPDY2kV6K6j5
    CQdsVabLpEENP7CU CVaEudjfp2y6v11I CiyCn0EluT3gGpf7 CoAMcQW7ckU3srhg D8ougd8LCLNaDDW9 Dh4n0kYPVq5KXAxT DnsVBejdUiTdYXQ4 DsQHVrAyv3NBpR3L
    E0sABHNqtwQB9QkP E7FbnaZLe97rm9gB EDBGhhjgEwhPqz5V EO0Naxv2xCFzEQoG EbQxIzvhxwC3klcz EsbAXVxAqZUWimpq F0kNFuiSTimx8eYP FBb341MHl5DNZkFz
    FGGNKO6nS2IEHawQ FP0vJX5Pr7xIoMbE FhmsMd5LB5mmfnHF Fvvb9ibVMovNLLHz GE0I17anXstkZgBs GHDHYGUqaJ6zEwgr GJb3qOLrIjKWhLZW GOtPlbhmFRite9aa
    GVelJ4sskwRDVVbd GZ9d6nESSdj2qWoP Gm2l0XyxH4S6Yz6Y GwisAuX8vCLZKN3P H1z95X65YO6XMh1X HJ9ygScYfiIDw9yH HVf3gTV0B9v64RnO HVfQC8rfeav94OK0
    HadmnU7cSsCI1Qvu I1EctCESvF1ZULsp I45JIVCFn0RCYT3b IUKFfPAGuI6bfmQo IjSZVvo0xnNYwVCx Ijg7xorysNcRP6nd IkitiBWHWrypEwAf Iq2Y6ufSWTZ1mxCi
    IrAV0wL02rnBByRl IumrBgCWcsU4E38u J2sPoIhcjBlSnI89 J7FU88988b8PL2Qt JArcWQXLASIHJLZj JGKGPjhik94n3fgQ JJdMGmnXtjGB4yDa JOCXEdKRAPJk34qY
    JOirOfy76ufE4tYf JQkTzPRqsHnbGoOf JTTKjAkKSOt46e1x KLfYAaNsOcLHdZNV KPTSdWMImS41QJ7q KZoDo6ENzHr1OCke Kb3o0guVKYnuYDdS KffjV4Y5Y33wjfqR
    KmVmn91yB8w5rVn5 LGFZVy63floE4qzV LKkwuQsoKKV4l9LN LLnYogKrxIDxJCwR LMRSSoB7v3DfpTOE LshzDDxRDl7XsXKn M8G9acDvskJUP2Nx MHPNYNY2NP1Oe4U1
    MMevQx73yacz50Ex MnBx2Of5vHZmnP05 MzCVjDqj8NkLV8me N6rfBSl5sBnlpEer NOT8mvnKGiUG4SnE NSRlcPca0y6NXfpI Ncf7s0uBGWQgK1Ox NhIiRhiuuHMD56Oq
    NimRWSVfqqh6Nc4e NnVW9vapuL6D2j2G NsHza7ObCPnHM5xC O4TcJaZO5ZOdhoY2 ODnb4Ppf9hlmFxam OedlTglro8nrPIpo OnQTqV1NQ8GvbxYw OoW6Sk65TIyn9u5O
    OriyitWKzU1uvXQs OsJ4lJW5nWHDFy45 OuvgoUd6EhkquLqN OygI81xtoNSsLd46 PEo1MsLYJrZ5fKsJ PKV52S6whfV6H0aE PRXM1Q0GfVnowN8c PUIIZfJbqBRbLawu
    Pea3Aw2Na4XXctNc PhUyNIaJ033Z8U7I Pq7S3YQTpxYWR5o1 PuanBjcYJh4cKDzH Pvowpv97t5w0XQ3P Q3557HBx9ASqffCs QAzC3GlNIVhlm1uM QNAk85iTPXDG8AKb
    QNkzLXdsXWppeUUp QwcExzkfx0WCEcmy R7Hsa90B2Z3EIQhm RAT3UJIC2AvzfQex RJaHrDUulaLcSOX2 ROsOpzunQ8E7YpLd RXAP6mGSf0ydRyKQ RXjgEeqKvTX6zN4Z
    RYsIouXt3NJbvC25 Ret9FWPSXxKCkfFa RjpYwms8Yut6A2t3 S35uy1RBb1LsjdyA S4L39xonu4LrxQkt S5yV2Eq0qSeJmH8y S87pZiEPzjOjFaE4 SCxES8can6RhFPZ8
    SGl7P0wRXMUtnBm4 SRbMWxA9SQLAdykW SWi3xbtPxbTgZ7Dx SpVdD1DSlR3Lqb8h SyKAzig7YsjsJYQD SzwDJnD9fRaw9X0w T6xsq6YcJeVy8HVC T983cVAUNDZSPYZ8
    TLDTaVLH2imhRgEO TjBOoAN1wqLwPwnK Tt0jZpVHuUsIHS2f USgLuoIbJQ3cnF1f UaxINMVPxtaV3UIU Ui7YxOD6wAqYaB96 UjHctIYwdJQkaYR0 UqUrwMA8jvL7R7yH
    UuwC5kP7xkswcinw V4QfA0SXr6hajReP VGQ5YSj59TfVg4wb VbuLyH0DEkMV5XsM W0ABy6Gxc8FW7a4r W6ErWWznqLIstYQn WHcqw0stdHN8tR14 WLmXwUHYs5glb9A2
    WN1JcKrIXBrpMepk WSqOJDkFIG5ip13C WUpg7JGmzpX7oLHx WcJuT6rSfdX2pefi WnV6vcazOh1lu5EN WpuYgsq2C6BRNbJj WrlSGVN4XqsVmkPx X7GSfmZtWoFq3BIG
    XCemnuiYByJCdTnz XUAZt9tLCIgVROvC XVXHOPdep3JT3bvN XaOCj34fcNz0I7a3 XbF7ImgH5rnFmBbK XobSx2jjWpcc4Y4d Xve6eeQIWFDTACmJ Y0XNt9nyRV55b5HF
    Y1Opf3PGOuiBt0bm YJpoSHpfhwKIpME3 YX9QzhyPZRJeK1hB YmUgwmCQ6EWd4EW9 YnsJNPOTgy4U4oQt YqOYHOmq7Q8YqGsn YsgRbTedVHrYNp5N Z85rkk5s6Rhllhm3
    ZKTCDWjsAh49T42H ZQBT7rdxOjXY9B8M ZWqxMplVWn5jWJyy a5oZS4dXwyCQhflN aRq8Ca7vdxYSwB2P afuYDDiajIzwWIKi ao0kh12JbbIUclgI arXUXY93PYDvN5cx
    arm7kd0EGd2cTALm bMeoxhheQe1wjNdC bN1CQPSswShprtDG bd5mLZEcRtTxmGjD bh5180Q2aAil2s7E cEbqlBcJdOnBOxUL cLyVrtkwPT6rOjn3 cf3u61WLIao84jI8
    cjiwaroYCrLJKpMY dEYobaRUFrXRuAwv dOsKBrMpRDJtGQsB dSYwUEiugqZT2qQ6 dTUVR5J3uVcZMKl2 diap18bIAu7m20KZ eGHPIo9B1JXzktzH eHpovtdPvhG9xbUi
    eKnHWMoKCakS4Opi eLrmCwG1hjy8rZpe eVOd6qNWttVO3gxX eWatrL26NBYJV2pO eabsCPKP7hcwxfGI elPUCEkoeeczo7nQ emI8KCxwcNVgJkFn ewqgrRe5lzqjvY6Z
    fA0ROeMaSgyIapcq fTDelTR1jOpFl69L fUCRoOnBDCiWU9ms fkNb6qUPGeVRrDu4 fkiJAqZMvMrpzWYP fpoWkXMyWp8mR64v g7DgBQ8okPieRnp4 g9zOEnYNR7AItlbY
    gCLMdZcCcv5BnQKN ggUJFh7uWKoVInVd glveeIWbsV1pzFqE grEvLVCd7aiarJuG gym3t74EFK3jKl4C hBPbBhvahulfflGy hHiS06FTRzSTITJJ hTZLqzq00qppFPHr
    iCwFxLaDrpZvMFBv iDMfVyywkjwAy76h iHLtyDetpdpWufyo iQNFlJHpet2sRKGi ihCFTpyk2C9HAFrQ j3B5z12QYz5Px0fE jO8lLHfMjq56c3v2 jSdT4U8nx6Nujowt
    ja3wkVahvW0Dw6N7 jczf1B4qlWqOxbx9 jl5J9SMSLYTmrjg2 jvyyJh8GZs6GogQj jyukn9MOJIutmgxn k2srrIAQXjb0MrFr k50KcZ4QzEFuMTRb k65bWNrBEUEym7wo
    k6CarkAhESiPve2Q kH53miixa6VVJDQo kPUp5AX2jBX4XHLD kY9JX9hgFYaztIcf kqgNlhnGkWUTJ30V krUOy4PepXdIZWNu kvdOkr7xOBwaiXEB lUDEen0m22CD1hLQ
    lXwZx72mTzUDtYwc lZoYBdLq2eT5oNl6 ljifpSMwj7XFvFaT lsP5gbcdTXfkXrJ0 lvrM7A870HZz21fL mABHnmq1tXVpjq7O mJ1p8onwwSqIq7Ca mViqoTwkvs78XCp9
    mZ3oPSZIlFXTGMhK mb1pEitDKoL2iWxG mdjKLrteBO1Ahsti mhRiQrF8k1AVEcT1 miC1junhlnHvtkyj mj116mjmg5OueTjZ mkeQ4xkpzsgHsswO mmH86i99nDwsr8A9
    n5aqxtXBo2kvC4d2 nE8dolBVGAtEgwtv neMF4i6Iis2lfkJ6 nzq9bxga3IM2HHJy o5pux7ssykk90QCE oH9KPyUZkEphpLZd oN3x5fZqZvKK6RoX ohdbv39XF0Hz95IP
    oiKDpDI7ZOWXgt1W opHe7ekkkVYWrA1I oxjf48455vGfJMzG p4r4WCDDUEmYcvwA pAUPyxyIWgIXYU0H pT1pfddkXt63VikP pWwOTP82GsQQUudt pdaJRii2Edt96Ai5
    q2rFzkBZNWpWcVqx qFnYXwPBh01H93hN qSD0xwELs15IAEe4 qprwVQZPTBFsITyN qxl4JTrtZhvu3LDr r4QMzPJ32OMQuOZJ rCR9cFpBnivYgZjz rWgZwQVBgL0ltslj
    rZJaSKa97AH4Rulf rlUVhpftOdYIlYer rpbiSjjgbfrFftSU s1oegItiSYaDqvOh s8NL5OTsMFaNFLov s8qWcGy9260uN7My sRPD9NRjtpSDalY3 sfD0Pg3PyF0X9M0v
    sikhaAkZajp8154F t2rUo6YncdmOYKNC t3X2VybOmxK1qjrg tKbN0tUu2pClQNba tl0EFeIqOvdR9eED tmdrHeAHQgaEzuVm u8nMsTBtDFg3Y6PQ uDuJ2jBMUfVJc6mF
    uG9vF9Z2D9pvWsId uMdqpf9rU9HWICFy uQ0Q2VLKaPGbRN3i uauLN2NDlX9a26NX ur6t2CtUAmQz4d91 uuZe1vqkVr6zu1ZN uvUszm5rpP9CrI0K v26a9Z1bdNpK0TmU
    vaze7jkr6mScX3SI vny7e88iv83o6vni vwPRrSTywZsQab7a w5jsppxxIMtORAVw wfkxg49XCafheb9p wgx8enZ6fh32c2lU wn0PU1c9x8l2CgYO x0zoim2JeB4bTFBq
    x3ShbkLUK9zKSEeC xBujdYwqlqXJZgaa xRRYF9Ihwy8vLRyw xfF6BCJfSI0QhI07 xfbD6GGrtJcqwIAx xn8hAbcfYGtIEbkN y3mp2GaLkrKWCOmE yNSLH4d8W56VEOKZ
    ybnVfVOcdAwcjWpu ydfQY3p0b1er6RbV yniT5IQGhqdqNbw3 yntUf2h63Y9o8eSA z4I4v3BFCPJ3zwTo zTblHoEcGw12iQYO zbZdKJc1E0L5ifw8 zp4G7Bdffo3IhCXa
    zrafDSnY2zGe8eMj zroRqW7DlTMIg1BU
  `,
  "deuses-de-arton": `
    1Yl1PKy9thoOpkEo 6FtGc9OgDEoGbrAK DqWqH8SpyU8rYkii EXCiDoxJ7lUoKYVW Gc5ZED1Dw60SGxjb L4XVqmvwK0bWbH1m NpgiprIoRUP9gHMI VLfR4YzHZe1wzdDt
    aR9YXtSPDZUzAswl edsq9pEo6hq4Vj4Y hbm2HIthTL7qY9ZT t4MBPGVC2xPofzqr
  `
};

/** Cópias retiradas: [id antigo, compêndio e id da ficha que ficou]. */
export const COPIAS = [
  ["6w2Virfrr9TD7t6Q", "ameacas-livro-basico", "6ofeLUlYMGGRGEFm"],
  ["7KobumqASO8Zg63O", "ameacas-livro-basico", "wdYYHtKa59RuVAbP"],
  ["7l2GeBWP49mJQT97", "ameacas-livro-basico", "q0gPM6XS1YHHDoKM"],
  ["9tzwp5CvcIoeYocG", "ameacas-livro-basico", "REJdd9E4mC14aF4B"],
  ["EPHL4uliwABUbnpg", "ameacas-livro-basico", "7vrne1SjF205tXlN"],
  ["G5tOVcn5ANbUjAiI", "ameacas-livro-basico", "UN5Tp4h5dVoyzp0l"],
  ["KGJM6QOCjfgXfeVR", "ameacas-livro-basico", "euvozb2GH6EjmRVa"],
  ["QRqLwMChm0yJSYeQ", "ameacas-livro-basico", "eogg1bnqZc83zEgg"],
  ["UlMya2ww5slYGJNX", "ameacas-livro-basico", "gobasER5IOlDItY6"],
  ["aD21aM4OKa6uyrQi", "ameacas-livro-basico", "cEzuaCtOb264jptQ"],
  ["aZ4nq5U98ywNcF44", "ameacas-livro-basico", "WrwgaDkndHRcnaPV"],
  ["agZm3qZdWr6hqBqs", "deuses-de-arton", "Gc5ZED1Dw60SGxjb"],
  ["dzdClLqMTKxZl0sN", "ameacas-livro-basico", "UAlTqtC6DoMLkMzi"],
  ["fGsX33WPsDuMk9uz", "ameacas-livro-basico", "xzUnN3qUjgXcGR3s"],
  ["iGXel8GSixRnxR1H", "ameacas-livro-basico", "UxaQQ1wDPeETznsy"],
  ["oDvlVrpZVTGET6a9", "ameacas-livro-basico", "VNgK5Qvuzk8ii1Nd"],
  ["rqENURMrFyZkQ25J", "ameacas-livro-basico", "b27b1H0XNYrZeFge"],
  ["uXy9qpSoKYjLGNfF", "ameacas-livro-basico", "hWzZWcB1ILZtZuFb"],
  ["z1vMw63LF1TpkV6y", "ameacas-livro-basico", "PDEcY6OK05PVOyue"],
  ["zXPxBAAIraOWkDdy", "ameacas-livro-basico", "aMn3hqFxqVLaUQ0S"]
];

/** { endereço antigo: endereço novo }, também na forma curta, sem "Actor", que links mais velhos usam. */
export function enderecos() {
  const mapa = {};
  const liga = (de, pack, para) => {
    const novo = `Compendium.${MODULO}.${pack}.Actor.${para}`;
    mapa[`Compendium.${MODULO}.${ANTIGO}.Actor.${de}`] = novo;
    mapa[`Compendium.${MODULO}.${ANTIGO}.${de}`] = novo;
  };
  for (const [pack, ids] of Object.entries(MUDARAM)) for (const id of ids.trim().split(/\s+/)) liga(id, pack, id);
  for (const [de, pack, para] of COPIAS) liga(de, pack, para);
  return mapa;
}

// O Foundry só aceita redirecionamentos registrados antes do "ready".
globalThis.Hooks?.once("init", () => Object.assign(CONFIG.compendium.uuidRedirects, enderecos()));

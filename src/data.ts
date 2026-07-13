import { Product, Order, Review, CustomerProfile } from './types';

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 8842,
    name: "Tabiiy Asal",
    category: "Shirinliklar",
    price: 120000,
    stock: 45,
    status: "Mavjud",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDRVmulokiMlqnZMq5Kz1ltPcx7rjBmyQo9Uz0CVNAHf7nCY2yV5Nop1KX-ZUvZl4h5lKvoU7PPZAD-jyAimhi0r9VH7Hugef1XeahCu2KFovSJaxDuBl_1XyLg2O8Qvn0HtQ_sOfhpVyTSZlkg4Ql1kHlSf_knJTBuzl6rEqGq3gG79_zIeC_j-40GFyvuWIF6xp0w0cGRU8rME7vc6vV36YzLYfvTXHhMVfnMP213pRfOey7aWtzLnQ"
  },
  {
    id: 5219,
    name: "Zaytun Yog'i",
    category: "Yog'lar",
    price: 85000,
    stock: 12,
    status: "Mavjud",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCAjYtkHXyo-WGLYP0M8cvzRkyLqL_gpZK3ZD3oer7chGSqm7Fd2r1IWcvGY69GvyPXT8Inj4MdarN9NqoPIZvoQUixwFtqxkMj90er79o4mwtPp3KgXaFXT81uMVPiREw2nF4krN6ryxNDkTEEAhd7Vvm9UzOst-AxRogVV1XvDpOuWoUpH4MU09Gx9HQNpVfBp8Bj0pLgYAs-JibKlBRoaUyNRmibp6teanIDPM_LUc-zTrL2WPmVVA"
  },
  {
    id: 3310,
    name: "Yopgan Non",
    category: "Un mahsulotlari",
    price: 4500,
    stock: 0,
    status: "Tugagan",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCtUfV_hwp3s3Ja6NI9Jj8IZLA750Fl1nAfZCAZoVh1Hlju3V5IcbnHmcsTq7vHVpZV63CxHE-rM2aZwFykLKQzAjUy_xqN7CkCmD3dcNuBYpCCCgPMZGemhgp5qehlALTsjdSzX4isn7JLF8OD9KTwciLMmCdPKwWBh0D2UWYaZbhenstE9lMpD2LCbO_WmcbSKAMVcDArPLq9vZXGTTpcePAer5sY-5GfhpQxsaRTYKc7t4QHKIsQLQ"
  },
  {
    id: 1042,
    name: "Samarqand Noni",
    category: "Un mahsulotlari",
    price: 12000,
    stock: 35,
    status: "Mavjud",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuAFTqS2gl8NkjwTvS60EAmUgv0Dg1yPG8FlAEH4KaoWF23dkRC9fZAqaNAXORrNGoQ27hq0Jh5Eo7AL_dZwblj_hCJPM9kfm9SoM1wnFR2y8QuphBBVAcGpaEX_UpgvP_sUp2NJcmh_OIRS2EI0SVScd7kA6eBdQuPYwnGC6Ymcaaymb6HbGJSnRP5yRhVvpX7Ea5fh4udgYEZxoJruF5MP1miy_GC83BPDhuvb0mPiyWJ51nBmXFCePA"
  },
  {
    id: 2056,
    name: "Mol Go'shti (Lazzat)",
    category: "Go'sht mahsulotlari",
    price: 95000,
    stock: 18,
    status: "Mavjud",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBblFq12hoZpXbkK1SHrny8KOavMrnol8vDm_SEI2ElXLDUor735Hb77jCM-rKIbx4x_Xm_73ihzOkx-hlpgOMBBMa7ePW4kLhwXSEs8CAHbeHSFCPhmh5bmj_tUOcjP-_78JIvCW7HCGkloUq3nV2I6xUopnRjoNcueAAHmw_TObPVLSy66xrfKck6PqALvGvIIS8nQea5yFInceAF2tYW3nWR0ZjmkjUIqfPZHfzpOChSEzIW1HMArA"
  },
  {
    id: 4012,
    name: "Anor Sharbati",
    category: "Ichimliklar",
    price: 25000,
    stock: 24,
    status: "Mavjud",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCa51KTyLLj_2to4qkWpEO6APRZ8T_ttIPurLddlx-bMRwDgkzoEGkA6AA90-EvCZWfqT9M_CmZ8N-I2ZBusJxXtxprGy_qJN-P7DdQeyljJgm2qP8t0VW5baHDQQsaZQh2P-1pylfX5rHbVHypr9YuBd0OOX0KFONfAADui6nuTj5bwL-bO7JHMcB6V_suHBTLF7aZp0KN1dcidJ0tLUj5DvOeiUdxH1dqiZs1udiWWPBS1fL7rgZHqw"
  },
  {
    id: 5092,
    name: "Uy Pishlog'i",
    category: "Sut mahsulotlari",
    price: 45000,
    stock: 15,
    status: "Mavjud",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuAUvhjMz4IENKZ3iLOXPr2_2a6Zq1bT3VX4AaqY00l68Q9JGSYVTeybPAWQvfpRjHIz95NLSMh7MpxTCsyNaGDApGHDjyVBTnKdyyYK-zqqTyRXZXedlsbHuLyU2w_lJo1CqKTkGoer6H-mnTn0PtuJsj2oYdvq-rcPZX8JjP3B078DX0nxk-C6rCSkV5QQne2VVODRqo--j7TEMBWI2Ksk3NW_B8e6w18t_bXBYQJdrB4q0kyrJTJwdA"
  }
];

export const INITIAL_ORDERS: Order[] = [];

export const INITIAL_REVIEWS: Review[] = [
  {
    id: "rev-1",
    author: "Dilshodbek O.",
    rating: 5,
    text: "Nonlari har doim issiq va mazali. Go'shti esa hamisha yangi bo'ladi. Sherqul bobodan boshqa joydan olmaymiz."
  },
  {
    id: "rev-2",
    author: "Malika S.",
    rating: 5,
    text: "Minimalist va ozoda do'kon. Mahsulotlar juda tartibli terilgan, servis ham a'lo darajada."
  },
  {
    id: "rev-3",
    author: "Jamshid T.",
    rating: 5,
    text: "Qishlog'imizdagi eng ishonchli maskan. Sifatiga gap yo'q, narxlari ham hamyonbop."
  }
];

export const INITIAL_CUSTOMER: CustomerProfile = {
  name: "Azamat Sherqulov",
  type: "Premium Mijoz",
  avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuByZG6cu9XVvI7JTQoUd58L8qorX5O_jpDSDswfXoy2m8-20icBtASwqjQ4Ioh_0YPI21oaH3EKQxdeqoKLhMJtr9navsWdoGkkb_WXh8gheF9PlVPQzq1E5l3z0HfjGWsNcadBFYSzlGqSFIn8VfiO3YFb4vQ62MvvTcID9X6NkzQbsqhYzakc82s1r7_9rcO00MEk6vBoPT3sfellchTTQwDdMRaBgbBcoFCtsCkjqpDbosMB5RVGVQ",
  email: "sherqsardor455@gmail.com",
  phone: "+998 91 455 43 23"
};

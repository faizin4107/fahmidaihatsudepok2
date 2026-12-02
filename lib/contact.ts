// Identitas sales, data showroom, dan rekening resmi — satu sumber untuk seluruh halaman.
// Sumber: kartu nama resmi. Setiap perubahan nomor rekening WAJIB dicek ulang ke dealer.

export const SALES = {
  name: 'Mohamad Fahmi',
  title: 'Senior Sales Executive',
  photo: '/images/fahmi.webp',
  whatsapp: { display: '0851-3550-6009', intl: '6285135506009' },
  phone: { display: '0812-9271-0631', tel: '+6281292710631' },
};

export const DEALER = {
  company: 'PT Astra International Tbk – Daihatsu',
  branch: 'Cabang Depok',
  address: 'Jl. Margonda Raya No.51 RT.1/RW.11, Depok, Kec. Pancoran Mas, Kota Depok, Jawa Barat 16431',
  hours: '08.00–17.00 WIB',
  mapsUrl:
    'https://maps.google.com/maps?udm&fvr=1&pvq=Cg0vZy8xMXk2M3F4Nl95IgYKABACGAOJAR6W7J45nbJx&lqi=ChRhc3RyYSBkYWloYXRzdSBkZXBva1ogGAAYARgCIhRhc3RyYSBkYWloYXRzdSBkZXBvayoCCAKSAQ9kYWloYXRzdV9kZWFsZXKqAQDqASIKIAgKEhxDSUFCSWhDT2lMY2FsMkpSemc0bEdyN3BxeDhI&cs=1&um=1&ie=UTF-8&fb=1&gl=id&sa=X&ftid=0x2e69ebc52ba3c09b:0x71b29d399eec961e',
  mapsEmbedUrl: `https://maps.google.com/maps?q=${encodeURIComponent('Astra Daihatsu Depok, Jl. Margonda Raya No.51, Depok')}&z=16&output=embed`,
};

/** Rekening resmi perusahaan untuk tanda jadi, DP, dan pelunasan (bukan rekening pribadi sales). */
export const OFFICIAL_ACCOUNTS = {
  holder: 'PT. Astra International, Tbk',
  banks: [
    { bank: 'BCA', branch: 'Cabang Sunter Podomoro', number: '093-019558-8' },
    { bank: 'Bank Permata', branch: 'Cabang Royal Sunter', number: '7-027736-976' },
  ],
};

export const waLink = (message: string) => `https://wa.me/${SALES.whatsapp.intl}?text=${encodeURIComponent(message)}`;

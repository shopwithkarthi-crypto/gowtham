/**
 * Profile data for the marriage biodata template.
 *
 * Everything that is specific to one person lives in this file. To reuse the
 * template for another profile, replace the values below (and the photos in
 * assets/images/) — no changes to index.html, CSS or script.js are needed.
 *
 * A value can be:
 *   - a plain string, shown as-is in both languages, e.g. 'B.Com., MBA (Finance)'
 *   - an object { ta, en }, where `ta` is the original Tamil text and `en` its
 *     English rendering. In English mode the original Tamil is also shown
 *     underneath the English text so nothing from the source is lost.
 *
 * Source: "Tamil Bio data GOWTHAM-1.pdf" (verified field by field).
 */
window.PROFILE = {
  /** Language shown on first visit: 'ta' (Tamil) or 'en' (English). */
  defaultLanguage: 'ta',

  /**
   * Privacy switches. Set to false before publishing publicly if you do not
   * want the details on the page or in the downloaded PDF.
   * Note: hidden values still exist in this file. For full privacy, also
   * delete them from the `contact` block below.
   */
  privacy: {
    showContact: true,   // phone number + Call / WhatsApp / Copy buttons
    showAddress: true    // postal address
  },

  meta: {
    title: {
      ta: 'S.கௌதம் | திருமண சுயவிவரம்',
      en: 'S. Gowtham | Marriage Biodata'
    }
  },

  pdf: {
    fileName: 'S-Gowtham-Marriage-Biodata'
  },

  blessing: {
    symbol: 'உ',
    text: 'ஸ்ரீ மதுரை வீரன் துணை!'
  },

  name: { ta: 'S.கௌதம்', en: 'S. Gowtham' },
  qualification: 'B.Com., MBA (Finance)',

  /** Photos are kept at their original resolution and aspect ratio. */
  photos: [
    {
      src: 'assets/images/gowtham-garden.jpg',
      small: 'assets/images/gowtham-garden-600.jpg',
      width: 1200,
      height: 1600,
      alt: {
        ta: 'பூந்தோட்டத்தில் மலர்க் கூடைகளின் அருகே நிற்கும் கௌதம்',
        en: 'Gowtham standing beside hanging flower baskets in a garden'
      }
    },
    {
      src: 'assets/images/gowtham-tulips.jpg',
      small: 'assets/images/gowtham-tulips-600.jpg',
      width: 1200,
      height: 1600,
      alt: {
        ta: 'துலிப் மலர்த் தோட்டத்தில் இருக்கையில் அமர்ந்திருக்கும் கௌதம்',
        en: 'Gowtham seated on a bench in a tulip garden'
      }
    },
    {
      src: 'assets/images/gowtham-snow.jpg',
      small: 'assets/images/gowtham-snow-600.jpg',
      width: 1200,
      height: 1600,
      alt: {
        ta: 'பனி படர்ந்த மலைகளின் முன் கௌதம்',
        en: 'Gowtham in front of snow-covered hills'
      }
    }
  ],
  /** Index into `photos` for the hero portrait and the PDF. */
  heroPhoto: 0,
  pdfPhoto: 0,

  /** தனிப்பட்ட விவரங்கள் — Personal details */
  personal: [
    { key: 'name', label: { ta: 'பெயர்', en: 'Name' }, value: { ta: 'S.கௌதம்', en: 'S. Gowtham' } },
    { key: 'dob', label: { ta: 'பிறந்த தேதி', en: 'Date of birth' }, value: '25-02-2001' },
    { key: 'tob', label: { ta: 'பிறந்த நேரம்', en: 'Time of birth' }, value: '12:33 PM' },
    { key: 'day', label: { ta: 'பிறந்த கிழமை', en: 'Day of birth' }, value: { ta: 'ஞாயிறு', en: 'Sunday' } },
    { key: 'community', label: { ta: 'இனம்', en: 'Religion & community' }, value: { ta: 'இந்து - கவரா நாயுடு', en: 'Hindu – Kavara Naidu' } },
    { key: 'complexion', label: { ta: 'நிறம்', en: 'Complexion' }, value: { ta: 'மாநிறம்', en: 'Wheatish' } }
  ],

  /** கல்வி மற்றும் தொழில் — Education & career. `icon` is a Lucide icon id. */
  career: [
    { icon: 'graduation-cap', label: { ta: 'கல்வி', en: 'Education' }, value: 'B.Com., MBA (Finance)' },
    { icon: 'briefcase', label: { ta: 'பதவி', en: 'Designation' }, value: 'Manager' },
    { icon: 'building-2', label: { ta: 'நிறுவனம்', en: 'Company' }, value: 'Sai Enterprises' },
    { icon: 'map-pin', label: { ta: 'பணியிடம்', en: 'Location' }, value: 'Dehradun' },
    { icon: 'wallet', label: { ta: 'மாத வருமானம்', en: 'Monthly income' }, value: '₹1,20,000' }
  ],

  /** குடும்ப விவரங்கள் — Family details. The first field of each parent is shown as the name. */
  family: {
    parents: [
      {
        fields: [
          { label: { ta: 'தந்தை பெயர்', en: "Father's name" }, value: { ta: 'S.செந்தில்குமார்', en: 'S. Senthilkumar' } },
          { label: { ta: 'தந்தை வேலை', en: "Father's occupation" }, value: 'SANMAR Engg. Ltd.' }
        ]
      },
      {
        fields: [
          { label: { ta: 'தாயார் பெயர்', en: "Mother's name" }, value: { ta: 'S.ஜெயந்தி', en: 'S. Jayanthi' } }
        ]
      }
    ],
    details: [
      { label: { ta: 'உடன்பிறந்தோர்', en: 'Siblings' }, value: { ta: 'இளைய சகோதரர் - 1 (திருமணமாகாதவர்)', en: '1 younger brother (unmarried)' } },
      { label: { ta: 'சகோதரர் வேலை', en: "Brother's occupation" }, value: 'Software Developer, Zoho, Chennai' },
      { label: { ta: 'சொத்து விவரம்', en: 'Property' }, value: { ta: 'சொந்த வீடு உள்ளது.', en: 'Own house' } }
    ]
  },

  /** ஜாதக விவரங்கள் — Horoscope details */
  horoscope: {
    details: [
      { label: { ta: 'ராசி', en: 'Rasi (moon sign)' }, value: { ta: 'மீனம்', en: 'Meenam (Pisces)' } },
      { label: { ta: 'நட்சத்திரம்', en: 'Nakshatra (star)' }, value: { ta: 'உத்திரட்டாதி - 1ஆம் பாதம்', en: 'Uthirattathi, pada 1' } },
      { label: { ta: 'லக்னம்', en: 'Lagnam (ascendant)' }, value: { ta: 'ரிசபம்', en: 'Rishabam (Taurus)' } },
      {
        label: { ta: 'சனி மகா தசா இருப்பு', en: 'Saturn Maha Dasa balance' },
        value: '16:03:12',
        note: { ta: 'வருடம் : மாதம் : நாள்', en: 'years : months : days' }
      }
    ],

    /**
     * South Indian charts, copied from the original biodata (not recalculated).
     * Keys are the fixed sign boxes: mesham, rishabam, mithunam, kadagam, simmam,
     * kanni, thulam, viruchigam, dhanusu, magaram, kumbam, meenam.
     * Planet keys: sun, moon, mars, mercury, jupiter, venus, saturn, rahu, ketu, lagna.
     * The order inside each box follows the original chart.
     */
    charts: [
      {
        id: 'rasi',
        title: { ta: 'இராசி', en: 'Rasi' },
        houses: {
          meenam: ['moon', 'venus'],
          mesham: ['saturn'],
          rishabam: ['lagna', 'jupiter'],
          mithunam: ['rahu'],
          kumbam: ['sun'],
          magaram: ['mercury'],
          dhanusu: ['ketu'],
          viruchigam: ['mars']
        }
      },
      {
        id: 'amsam',
        title: { ta: 'அம்சம்', en: 'Amsam' },
        houses: {
          meenam: ['jupiter', 'rahu'],
          rishabam: ['mercury'],
          kumbam: ['sun', 'venus'],
          simmam: ['moon'],
          magaram: ['lagna'],
          viruchigam: ['saturn'],
          kanni: ['mars', 'ketu']
        }
      }
    ]
  },

  /** எதிர்பார்ப்பு — Partner expectations */
  expectations: [
    { label: { ta: 'கல்வித் தகுதி', en: 'Educational qualification' }, value: 'Any Degree' },
    { label: { ta: 'குடும்பப் பின்னணி', en: 'Family background' }, value: { ta: 'நல்ல குடும்பம்', en: 'Good family' } }
  ],

  /** தொடர்புக்கு — Contact */
  contact: {
    address: {
      label: { ta: 'முகவரி', en: 'Address' },
      value: {
        ta: '62, பழைய காலனி, மணப்பாறை, திருச்சி மாவட்டம்',
        en: '62, Pazhaya Colony, Manapparai, Tiruchirappalli District'
      }
    },
    phone: {
      label: { ta: 'தொடர்பு எண்', en: 'Phone' },
      display: '99942 04419',
      tel: '+919994204419'
    },
    whatsapp: {
      number: '919994204419',
      message: {
        ta: 'வணக்கம், S.கௌதம் அவர்களின் திருமண சுயவிவரத்தைப் பார்த்தோம். மேலும் விவரங்கள் அறிய விரும்புகிறோம்.',
        en: "Hello, we saw S. Gowtham's marriage biodata and would like to know more."
      }
    }
  }
};

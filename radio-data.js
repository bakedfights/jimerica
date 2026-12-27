/* JIMERICA Radio Request & Shazam Hub data.
   Every station website, contact page and X handle below was checked on December 26, 2026
   against the station's own site (or, where noted, the station's own social profile). */
window.RADIO_DATA = {
  checkedLabel: "December 26, 2026",
  songs: [
    { id: "who", title: "WHO", artist: "Jimin", shazam: "https://www.shazam.com/song/1751773093/who" },
    { id: "like-crazy", title: "Like Crazy", artist: "Jimin", shazam: "https://www.shazam.com/song/1676947244/like-crazy" },
    { id: "be-mine", title: "Be Mine", artist: "Jimin", shazam: "https://www.shazam.com/song/1751773088/be-mine" },
    { id: "set-me-free-pt-2", title: "Set Me Free Pt.2", artist: "Jimin", shazam: "https://www.shazam.com/song/1675962543/set-me-free-pt-2" },
    { id: "closer-than-this", title: "Closer Than This", artist: "Jimin", shazam: "https://www.shazam.com/song/1721409260/closer-than-this" },
    { id: "smeraldo", title: "Smeraldo Garden Marching Band", artist: "Jimin & Loco", shazam: "https://www.shazam.com/song/1752552299/smeraldo-garden-marching-band" }
  ],
  shazamArtist: "https://www.shazam.com/artist/jimin/1620160561",
  shazamChecklist: ["who", "like-crazy", "be-mine", "set-me-free-pt-2", "closer-than-this"],
  countries: [
    { id: "national", label: "National & syndicated" },
    { id: "us", label: "United States" },
    { id: "uk", label: "United Kingdom" },
    { id: "ca", label: "Canada" },
    { id: "au", label: "Australia" },
    { id: "br", label: "Brazil" },
    { id: "mx", label: "Mexico" },
    { id: "ph", label: "Philippines" }
  ],
  stations: [
    /* National / syndicated */
    { id: "mrl", name: "Most Requested Live with Romeo", place: "Syndicated weekend countdown show", country: "national", freq: "", url: "https://mostrequestedlive.iheart.com/", urlLabel: "Show website", x: "MostRequestLive", contact: "Call or text the studio: 855-495-7274", note: "Airs Saturday nights on hit stations across the US." },
    { id: "at40", name: "American Top 40", place: "Syndicated weekly countdown show", country: "national", freq: "", url: "https://www.americantop40.com/", urlLabel: "Show website", x: "AmericanTop40", contact: "Requests & shoutouts: 1-877-AT40-FAN" },
    { id: "siriusxm-hits-1", name: "SiriusXM Hits 1", place: "SiriusXM satellite radio", country: "national", freq: "Ch. 2", url: "https://www.siriusxm.com/channels/siriusxm-hits-1", urlLabel: "Channel page", x: "siriusxmhits1", contact: "Call or text: 877-MY-HITS-1" },

    /* United States */
    { id: "z100-ny", name: "Z100", place: "New York, NY", state: "NY", country: "us", freq: "100.3 FM", url: "https://z100.iheart.com/", contactUrl: "https://z100.iheart.com/contact/", urlLabel: "Station website", x: "Z100NewYork", contact: "Studio line: 800-242-0100 · Text: 55100" },
    { id: "kiis-la", name: "102.7 KIIS FM", place: "Los Angeles, CA", state: "CA", country: "us", freq: "102.7 FM", url: "https://kiisfm.iheart.com/", contactUrl: "https://kiisfm.iheart.com/contact/", urlLabel: "Station website", x: "1027KIISFM", contact: "Studio line: 1-800-520-1027" },
    { id: "kiss-chicago", name: "103.5 KISS FM", place: "Chicago, IL", state: "IL", country: "us", freq: "103.5 FM", url: "https://1035kissfm.iheart.com/", contactUrl: "https://1035kissfm.iheart.com/contact/", urlLabel: "Station website", x: "1035KISSFM", contact: "Studio line: 855-591-1035" },
    { id: "kiss-dallas", name: "106.1 KISS FM", place: "Dallas / Fort Worth, TX", state: "TX", country: "us", freq: "106.1 FM", url: "https://1061kissfm.iheart.com/", contactUrl: "https://1061kissfm.iheart.com/contact/", urlLabel: "Station website", x: "1061kissfmdfw", contact: "Studio line: 833-673-1061" },
    { id: "krbe", name: "104.1 KRBE", place: "Houston, TX", state: "TX", country: "us", freq: "104.1 FM", url: "https://krbe.com/", contactUrl: "https://www.krbe.com/connect/", urlLabel: "Station website", x: "krbe", contact: "Studio line: 833-390-KRBE (5723)" },
    { id: "y100", name: "Y100", place: "Miami, FL", state: "FL", country: "us", freq: "100.7 FM", url: "https://y100.iheart.com/", contactUrl: "https://y100.iheart.com/contact/", urlLabel: "Station website", x: "Y100MIAMI", contact: "Studio line: 1-866-645-Y100" },
    { id: "power-atl", name: "Power 105.3", place: "Atlanta, GA", state: "GA", country: "us", freq: "105.3 FM", url: "https://power1053.iheart.com/", contactUrl: "https://power1053.iheart.com/contact/", urlLabel: "Station website", x: "POWERATL", contact: "Studio line: 855-404-1053", note: "Atlanta's hit station, formerly on 96.1." },
    { id: "kiss108", name: "Kiss 108", place: "Boston, MA", state: "MA", country: "us", freq: "107.9 FM", url: "https://kiss108.iheart.com/", contactUrl: "https://kiss108.iheart.com/contact/", urlLabel: "Station website", x: "Kiss108", contact: "Studio line: 877-617-1108" },
    { id: "now997", name: "99.7 NOW", place: "San Francisco Bay Area, CA", state: "CA", country: "us", freq: "99.7 FM", url: "https://www.997now.com/", contactUrl: "https://www.997now.com/contact-us/", urlLabel: "Station website", x: "997now", contact: "Contest/request line: 888-456-9970" },
    { id: "hits-seattle", name: "HITS 106.1", place: "Seattle, WA", state: "WA", country: "us", freq: "106.1 FM", url: "https://hits1061seattle.iheart.com/", contactUrl: "https://hits1061seattle.iheart.com/contact/", urlLabel: "Station website", x: "hits1061seattle", contact: "Studio line: 888-343-1061 · Text: 41061", note: "Seattle's hit station, formerly 106.1 KISS FM." },
    { id: "q102", name: "Q102", place: "Philadelphia, PA", state: "PA", country: "us", freq: "102.1 FM", url: "https://q102.iheart.com/", contactUrl: "https://q102.iheart.com/contact/", urlLabel: "Station website", x: "Q102Philly", contact: "Studio line: 215-263-1021 · Text: 71021" },
    { id: "hot995", name: "HOT 99.5", place: "Washington, DC", state: "DC", country: "us", freq: "99.5 FM", url: "https://hot995.iheart.com/", contactUrl: "https://hot995.iheart.com/contact/", urlLabel: "Station website", x: "hot995", contact: "Studio line: 877-995-4681 · Text: 99338" },
    { id: "kiss-phoenix", name: "104.7 KISS FM", place: "Phoenix, AZ", state: "AZ", country: "us", freq: "104.7 FM", url: "https://1047kissfm.iheart.com/", contactUrl: "https://1047kissfm.iheart.com/contact/", urlLabel: "Station website", x: "KISSFMPhoenix", contact: "Studio line: (602) 260-1047" },
    { id: "channel955", name: "Channel 955", place: "Detroit, MI", state: "MI", country: "us", freq: "95.5 FM", url: "https://channel955.iheart.com/", contactUrl: "https://channel955.iheart.com/contact/", urlLabel: "Station website", x: "channel955", contact: "Studio line: (313) 631-9595 · Text: 95500" },
    { id: "kdwb", name: "101.3 KDWB", place: "Minneapolis / St. Paul, MN", state: "MN", country: "us", freq: "101.3 FM", url: "https://kdwb.iheart.com/", contactUrl: "https://kdwb.iheart.com/contact/", urlLabel: "Station website", x: "1013KDWB", contact: "Studio line: 651-989-5392 · Text: 53921" },
    { id: "z100-portland", name: "Z100 Portland", place: "Portland, OR", state: "OR", country: "us", freq: "100.3 FM", url: "https://z100portland.iheart.com/", contactUrl: "https://z100portland.iheart.com/contact/", urlLabel: "Station website", x: "z100portland", contact: "Studio line: (888) 483-0100" },

    /* United Kingdom */
    { id: "bbc-radio-1", name: "BBC Radio 1", place: "United Kingdom (national)", country: "uk", freq: "", url: "https://www.bbc.co.uk/programmes/articles/1qDmdH8V94XKTPB51Q6ZFPN/about-radio-1", urlLabel: "Contact Radio 1", x: "BBCR1", contact: "WhatsApp: 03700 100 100" },
    { id: "capital", name: "Capital", place: "United Kingdom (network)", country: "uk", freq: "", url: "https://www.capitalfm.com/", contactUrl: "https://www.capitalfm.com/digital/contact/", urlLabel: "Station website", x: "CapitalOfficial", contact: "Text the studio: 83958 · WhatsApp: 0345 6000 958" },
    { id: "hits-radio-uk", name: "Hits Radio", place: "United Kingdom (network)", country: "uk", freq: "", url: "https://www.hellorayo.co.uk/hits-radio", contactUrl: "https://www.hellorayo.co.uk/hits-radio/how-else-to-get-in-touch", urlLabel: "Station website", x: "HitsRadioUK", contact: "Text HITS and your message to 63103" },

    /* Canada */
    { id: "virgin-toronto", name: "99.9 Virgin Radio", place: "Toronto, ON", country: "ca", freq: "99.9 FM", url: "https://www.virginradio.ca/toronto/", urlLabel: "Station website", x: "VirginRadioTO", contact: "Studio: (416) 872-9999 · Text: 99999" },
    { id: "kiss925", name: "KiSS 92.5", place: "Toronto, ON", country: "ca", freq: "92.5 FM", url: "https://www.kiss925.com/", urlLabel: "Station website", x: "KiSS925", contact: "Call: 416-870-8888 · Text: 925-555" },

    /* Australia */
    { id: "kiis1065", name: "KIIS 1065", place: "Sydney, NSW", country: "au", freq: "106.5 FM", url: "https://www.kiis1065.com.au/", contactUrl: "https://www.kiis1065.com.au/about-us/contact-and-complaints/", urlLabel: "Station website", x: "KIIS1065" },
    { id: "nova969", name: "Nova 96.9", place: "Sydney, NSW", country: "au", freq: "96.9 FM", url: "https://novafm.com.au/station/nova969", urlLabel: "Station website", x: "", note: "We couldn't confirm an official X account for Nova, so only the website is linked." },

    /* Brazil */
    { id: "mix-fm", name: "Mix FM", place: "São Paulo, SP", country: "br", freq: "106.3 FM", url: "https://radiomixfm.com.br/", urlLabel: "Station website", x: "radiomixfm" },

    /* Mexico */
    { id: "exa-fm", name: "Exa FM", place: "Mexico (network)", country: "mx", freq: "", url: "https://exafm.com/", urlLabel: "Station website", x: "ExaFM" },
    { id: "los40-mx", name: "LOS40 México", place: "Mexico (network)", country: "mx", freq: "", url: "https://los40.com.mx/", urlLabel: "Station website", x: "los40mx" },

    /* Philippines */
    { id: "magic899", name: "Magic 89.9", place: "Manila", country: "ph", freq: "89.9 FM", url: "https://magic899.com/", urlLabel: "Station website (song request form)", x: "magic899", note: "The homepage has a Song Request form." },
    { id: "rx931", name: "Monster RX 93.1", place: "Manila", country: "ph", freq: "93.1 FM", url: "https://rx931.com/", contactUrl: "https://rx931.com/Contact", urlLabel: "Station website", x: "RX931" }
  ]
};

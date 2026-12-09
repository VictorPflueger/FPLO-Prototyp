// Synthetic case of Fplo Lotse, written by tools/build-data.mjs. Do not edit: change the tool and run it again.
// Invented: the railway undertaking, the timetable, the closure, the Fplo and its three errors, the vehicles and
// every effort figure. Real: the station names and their order on the line Hannover Hbf to Göttingen.
window.FPLO_DATA = {
 "operator": "Weserbergbahn",
 "line": {
  "name": "R2",
  "stations": [
   "Hannover Hbf",
   "Sarstedt",
   "Nordstemmen",
   "Elze (Han)",
   "Banteln",
   "Alfeld (Leine)",
   "Freden (Leine)",
   "Kreiensen",
   "Einbeck-Salzderhelden",
   "Northeim (Han)",
   "Nörten-Hardenberg",
   "Göttingen"
  ],
  "run": [
   0,
   12,
   19,
   25,
   30,
   38,
   45,
   53,
   59,
   66,
   73,
   83
  ]
 },
 "service": {
  "weekday": {
   "S": {
    "no": 24701,
    "first": "05:10",
    "last": "23:10",
    "every": 60
   },
   "N": {
    "no": 24700,
    "first": "04:48",
    "last": "22:48",
    "every": 60
   }
  },
  "weekend": {
   "S": {
    "no": 24751,
    "first": "06:10",
    "last": "22:10",
    "every": 120
   },
   "N": {
    "no": 24750,
    "first": "05:48",
    "last": "21:48",
    "every": 120
   }
  }
 },
 "closure": {
  "work": "Gleiserneuerung",
  "north": "Alfeld (Leine)",
  "south": "Kreiensen",
  "fromDay": "2027-01-15",
  "from": "22:30",
  "toDay": "2027-01-18",
  "to": "04:30"
 },
 "bus": {
  "minutes": 35,
  "late": 25
 },
 "weekend": [
  "2027-01-16",
  "2027-01-17"
 ],
 "vehicles": {
  "south": {
   "Göttingen": 1
  },
  "north": {
   "Hannover Hbf": 1
  },
  "turn": 10
 },
 "repair": {
  "to": "Göttingen",
  "count": 1,
  "from": "Hannover Hbf",
  "dep": "21:20",
  "day": "2027-01-15"
 },
 "fplo": {
  "received": "2027-01-06",
  "receivedAt": "08:30",
  "pages": 12,
  "number": "1/2027",
  "deadlineWeeks": 3,
  "text": "Fahrplananordnung (Fplo) Nr. 1/2027, Region Nord\nAn: Weserbergbahn, Linie R2\nBaumaßnahme: Gleiserneuerung Alfeld (Leine) > Kreiensen\nSperrung: Fr 15.01.2027 22:30 bis Mo 18.01.2027 04:30\nErsatzverkehr: Busse Alfeld (Leine) > Kreiensen, Fahrzeit 35 min\n\nZug 24734 | Fr 15.01.2027 | Göttingen > Hannover Hbf\nTeilausfall Kreiensen > Alfeld (Leine), Ersatzverkehr mit Bussen\nKreiensen an 22:18 | Alfeld (Leine) ab 22:58 | Hannover Hbf an 23:36\n\nZug 24735 | Fr 15.01.2027 | Hannover Hbf > Göttingen\nTeilausfall Alfeld (Leine) > Kreiensen, Ersatzverkehr mit Bussen\nAlfeld (Leine) an 22:48 | Kreiensen ab 23:28 | Göttingen an 23:58\n\nZug 24736 | Fr 15.01.2027 | Göttingen > Hannover Hbf\nTeilausfall Kreiensen > Alfeld (Leine), Ersatzverkehr mit Bussen\nKreiensen an 23:18 | Alfeld (Leine) ab 23:58 | Hannover Hbf an 00:36\n\nZug 24737 | Fr 15.01.2027 | Hannover Hbf > Göttingen\nTeilausfall Alfeld (Leine) > Kreiensen, Ersatzverkehr mit Bussen\nAlfeld (Leine) an 23:48 | Kreiensen ab 00:28 | Göttingen an 00:58\n\nZug 24750 | Sa 16.01.2027 | Göttingen > Hannover Hbf\nTeilausfall Kreiensen > Alfeld (Leine), Ersatzverkehr mit Bussen\nKreiensen an 06:18 | Alfeld (Leine) ab 06:58 | Hannover Hbf an 07:36\n\nZug 24751 | Sa 16.01.2027 | Hannover Hbf > Göttingen\nTeilausfall Alfeld (Leine) > Kreiensen, Ersatzverkehr mit Bussen\nAlfeld (Leine) an 06:48 | Kreiensen ab 07:28 | Göttingen an 07:58\n\nZug 24752 | Sa 16.01.2027 | Göttingen > Hannover Hbf\nTeilausfall Kreiensen > Alfeld (Leine), Ersatzverkehr mit Bussen\nKreiensen an 08:18 | Alfeld (Leine) ab 08:58 | Hannover Hbf an 09:36\n\nZug 24753 | Sa 16.01.2027 | Hannover Hbf > Göttingen\nTeilausfall Alfeld (Leine) > Kreiensen, Ersatzverkehr mit Bussen\nAlfeld (Leine) an 08:48 | Kreiensen ab 09:28 | Göttingen an 09:58\n\nZug 24754 | Sa 16.01.2027 | Göttingen > Hannover Hbf\nTeilausfall Kreiensen > Alfeld (Leine), Ersatzverkehr mit Bussen\nKreiensen an 10:18 | Alfeld (Leine) ab 10:58 | Hannover Hbf an 11:36\n\nZug 24755 | Sa 16.01.2027 | Hannover Hbf > Göttingen\nTeilausfall Alfeld (Leine) > Kreiensen, Ersatzverkehr mit Bussen\nAlfeld (Leine) an 10:48 | Kreiensen ab 11:28 | Göttingen an 11:58\n\nZug 24756 | Sa 16.01.2027 | Göttingen > Hannover Hbf\nTeilausfall Kreiensen > Alfeld (Leine), Ersatzverkehr mit Bussen\nKreiensen an 12:18 | Alfeld (Leine) ab 12:58 | Hannover Hbf an 13:36\n\nZug 24757 | Sa 16.01.2027 | Hannover Hbf > Göttingen\nTeilausfall Alfeld (Leine) > Kreiensen, Ersatzverkehr mit Bussen\nAlfeld (Leine) an 12:48 | Kreiensen ab 13:28 | Göttingen an 13:58\n\nZug 24717 | Sa 16.01.2027 | Hannover Hbf > Göttingen\nTeilausfall Alfeld (Leine) > Kreiensen, Ersatzverkehr mit Bussen\nAlfeld (Leine) an 13:48 | Kreiensen ab 14:28 | Göttingen an 14:58\n\nZug 24758 | Sa 16.01.2027 | Göttingen > Hannover Hbf\nTeilausfall Kreiensen > Alfeld (Leine), Ersatzverkehr mit Bussen\nKreiensen an 14:18 | Alfeld (Leine) ab 14:58 | Hannover Hbf an 15:36\n\nZug 24759 | Sa 16.01.2027 | Hannover Hbf > Göttingen\nTeilausfall Alfeld (Leine) > Kreiensen, Ersatzverkehr mit Bussen\nAlfeld (Leine) an 14:48 | Kreiensen ab 15:13 | Göttingen an 15:58\n\nZug 24761 | Sa 16.01.2027 | Hannover Hbf > Göttingen\nTeilausfall Alfeld (Leine) > Kreiensen, Ersatzverkehr mit Bussen\nAlfeld (Leine) an 16:48 | Kreiensen ab 17:28 | Göttingen an 17:58\n\nZug 24762 | Sa 16.01.2027 | Göttingen > Hannover Hbf\nTeilausfall Kreiensen > Alfeld (Leine), Ersatzverkehr mit Bussen\nKreiensen an 18:18 | Alfeld (Leine) ab 18:58 | Hannover Hbf an 19:36\n\nZug 24763 | Sa 16.01.2027 | Hannover Hbf > Göttingen\nTeilausfall Alfeld (Leine) > Kreiensen, Ersatzverkehr mit Bussen\nAlfeld (Leine) an 18:48 | Kreiensen ab 19:28 | Göttingen an 19:58\n\nZug 24764 | Sa 16.01.2027 | Göttingen > Hannover Hbf\nTeilausfall Kreiensen > Alfeld (Leine), Ersatzverkehr mit Bussen\nKreiensen an 20:18 | Alfeld (Leine) ab 20:58 | Hannover Hbf an 21:36\n\nZug 24765 | Sa 16.01.2027 | Hannover Hbf > Göttingen\nTeilausfall Alfeld (Leine) > Kreiensen, Ersatzverkehr mit Bussen\nAlfeld (Leine) an 20:48 | Kreiensen ab 21:28 | Göttingen an 21:58\n\nZug 24766 | Sa 16.01.2027 | Göttingen > Hannover Hbf\nTeilausfall Kreiensen > Alfeld (Leine), Ersatzverkehr mit Bussen\nKreiensen an 22:18 | Alfeld (Leine) ab 22:58 | Hannover Hbf an 23:36\n\nZug 24767 | Sa 16.01.2027 | Hannover Hbf > Göttingen\nTeilausfall Alfeld (Leine) > Kreiensen, Ersatzverkehr mit Bussen\nAlfeld (Leine) an 22:48 | Kreiensen ab 23:28 | Göttingen an 23:58\n\nZug 24750 | So 17.01.2027 | Göttingen > Hannover Hbf\nTeilausfall Kreiensen > Alfeld (Leine), Ersatzverkehr mit Bussen\nKreiensen an 06:18 | Alfeld (Leine) ab 06:58 | Hannover Hbf an 07:36\n\nZug 24751 | So 17.01.2027 | Hannover Hbf > Göttingen\nTeilausfall Alfeld (Leine) > Kreiensen, Ersatzverkehr mit Bussen\nAlfeld (Leine) an 06:48 | Kreiensen ab 07:28 | Göttingen an 07:58\n\nZug 24752 | So 17.01.2027 | Göttingen > Hannover Hbf\nTeilausfall Kreiensen > Alfeld (Leine), Ersatzverkehr mit Bussen\nKreiensen an 08:18 | Alfeld (Leine) ab 08:58 | Hannover Hbf an 09:36\n\nZug 24753 | So 17.01.2027 | Hannover Hbf > Göttingen\nTeilausfall Alfeld (Leine) > Kreiensen, Ersatzverkehr mit Bussen\nAlfeld (Leine) an 08:48 | Kreiensen ab 09:28 | Göttingen an 09:58\n\nZug 24754 | So 17.01.2027 | Göttingen > Hannover Hbf\nTeilausfall Kreiensen > Alfeld (Leine), Ersatzverkehr mit Bussen\nKreiensen an 10:18 | Alfeld (Leine) ab 10:58 | Hannover Hbf an 11:36\n\nZug 24755 | So 17.01.2027 | Hannover Hbf > Göttingen\nTeilausfall Alfeld (Leine) > Kreiensen, Ersatzverkehr mit Bussen\nAlfeld (Leine) an 10:48 | Kreiensen ab 11:28 | Göttingen an 11:58\n\nZug 24756 | So 17.01.2027 | Göttingen > Hannover Hbf\nTeilausfall Kreiensen > Alfeld (Leine), Ersatzverkehr mit Bussen\nKreiensen an 12:18 | Alfeld (Leine) ab 12:58 | Hannover Hbf an 13:36\n\nZug 24757 | So 17.01.2027 | Hannover Hbf > Göttingen\nTeilausfall Alfeld (Leine) > Kreiensen, Ersatzverkehr mit Bussen\nAlfeld (Leine) an 12:48 | Kreiensen ab 13:28 | Göttingen an 13:58\n\nZug 24758 | So 17.01.2027 | Göttingen > Hannover Hbf\nTeilausfall Kreiensen > Alfeld (Leine), Ersatzverkehr mit Bussen\nKreiensen an 14:18 | Alfeld (Leine) ab 14:58 | Hannover Hbf an 15:36\n\nZug 24759 | So 17.01.2027 | Hannover Hbf > Göttingen\nTeilausfall Alfeld (Leine) > Kreiensen, Ersatzverkehr mit Bussen\nAlfeld (Leine) an 14:48 | Kreiensen ab 15:28 | Göttingen an 15:58\n\nZug 24760 | So 17.01.2027 | Göttingen > Hannover Hbf\nTeilausfall Kreiensen > Alfeld (Leine), Ersatzverkehr mit Bussen\nKreiensen an 16:18 | Alfeld (Leine) ab 16:58 | Hannover Hbf an 17:36\n\nZug 24761 | So 17.01.2027 | Hannover Hbf > Göttingen\nTeilausfall Alfeld (Leine) > Kreiensen, Ersatzverkehr mit Bussen\nAlfeld (Leine) an 16:48 | Kreiensen ab 17:28 | Göttingen an 17:58\n\nZug 24762 | So 17.01.2027 | Göttingen > Hannover Hbf\nTeilausfall Kreiensen > Alfeld (Leine), Ersatzverkehr mit Bussen\nKreiensen an 18:18 | Alfeld (Leine) ab 18:58 | Hannover Hbf an 19:36\n\nZug 24763 | So 17.01.2027 | Hannover Hbf > Göttingen\nTeilausfall Alfeld (Leine) > Kreiensen, Ersatzverkehr mit Bussen\nAlfeld (Leine) an 18:48 | Kreiensen ab 19:28 | Göttingen an 19:58\n\nZug 24764 | So 17.01.2027 | Göttingen > Hannover Hbf\nTeilausfall Kreiensen > Alfeld (Leine), Ersatzverkehr mit Bussen\nKreiensen an 20:18 | Alfeld (Leine) ab 20:58 | Hannover Hbf an 21:36\n\nZug 24765 | So 17.01.2027 | Hannover Hbf > Göttingen\nTeilausfall Alfeld (Leine) > Kreiensen, Ersatzverkehr mit Bussen\nAlfeld (Leine) an 20:48 | Kreiensen ab 21:28 | Göttingen an 21:58\n\nZug 24766 | So 17.01.2027 | Göttingen > Hannover Hbf\nTeilausfall Kreiensen > Alfeld (Leine), Ersatzverkehr mit Bussen\nKreiensen an 22:18 | Alfeld (Leine) ab 22:58 | Hannover Hbf an 23:36\n\nZug 24767 | So 17.01.2027 | Hannover Hbf > Göttingen\nTeilausfall Alfeld (Leine) > Kreiensen, Ersatzverkehr mit Bussen\nAlfeld (Leine) an 22:48 | Kreiensen ab 23:28 | Göttingen an 23:58\n"
 },
 "effort": {
  "readPerTrain": 12,
  "checkPerTrain": 5,
  "perError": 45,
  "rotation": 180,
  "infoBase": 120,
  "infoPerTrain": 2,
  "reviewPerTrain": 1,
  "reviewCheck": 10,
  "reviewQuery": 10,
  "reviewRotation": 15,
  "reviewInfo": 15,
  "hoursPerDay": 5,
  "answerDays": 2
 },
 "crew": {
  "noticeDays": 7,
  "deadline": "2027-01-08"
 },
 "passengers": {
  "perTrain": {
   "weekday": 140,
   "weekend": 95
  }
 },
 "planted": {
  "time": {
   "no": 24759,
   "day": "2027-01-16",
   "kreiensenAb": "15:13"
  },
  "gap": {
   "no": 24760,
   "day": "2027-01-16"
  },
  "day": {
   "no": 24717,
   "day": "2027-01-16"
  }
 }
};

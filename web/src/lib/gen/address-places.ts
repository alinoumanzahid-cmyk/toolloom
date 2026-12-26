/**
 * Real towns and postcodes (first part only for the UK and Canada), checked against the GeoNames data served by
 * api.zippopotam.us. Each line is "code|state or region|town,phone area code,postcodes;town,…".
 */
export const PLACE_DATA = {
US: `AL|Alabama|Birmingham,205,35203 35205 35209;Montgomery,334,36104 36106 36109;Huntsville,256,35801 35802 35806
AK|Alaska|Anchorage,907,99501 99503 99508;Fairbanks,907,99701 99709;Juneau,907,99801
AZ|Arizona|Phoenix,602,85004 85012 85016;Tucson,520,85701 85716 85719;Mesa,480,85201 85204 85210
AR|Arkansas|Little Rock,501,72201 72205 72207;Fayetteville,479,72701 72703;Jonesboro,870,72401 72404
CA|California|Los Angeles,213,90012 90017 90026;San Francisco,415,94103 94109 94110;San Diego,619,92101 92103 92104;Sacramento,916,95814 95816 95818
CO|Colorado|Denver,303,80202 80205 80209;Colorado Springs,719,80903 80907 80918;Boulder,303,80301 80302 80303
CT|Connecticut|Hartford,860,06103 06105 06106;New Haven,203,06510 06511 06515;Stamford,203,06901 06902 06905
DE|Delaware|Wilmington,302,19801 19805 19806;Dover,302,19901 19904;Newark,302,19711 19713
DC|District of Columbia|Washington,202,20001 20009 20010 20016
FL|Florida|Miami,305,33130 33131 33137;Orlando,407,32801 32803 32806;Tampa,813,33602 33606 33609;Jacksonville,904,32202 32205 32207
GA|Georgia|Atlanta,404,30303 30308 30312;Savannah,912,31401 31405 31406;Augusta,706,30901 30904 30909
HI|Hawaii|Honolulu,808,96813 96814 96822;Hilo,808,96720;Kailua,808,96734
ID|Idaho|Boise,208,83702 83705 83706;Idaho Falls,208,83401 83402;Meridian,208,83642 83646
IL|Illinois|Chicago,312,60601 60607 60614;Springfield,217,62701 62702 62704;Naperville,630,60540 60563
IN|Indiana|Indianapolis,317,46204 46205 46220;Fort Wayne,260,46802 46805 46815;Bloomington,812,47401 47403 47404
IA|Iowa|Des Moines,515,50309 50311 50312;Cedar Rapids,319,52402 52403 52404;Davenport,563,52801 52803 52806
KS|Kansas|Wichita,316,67202 67208 67212;Topeka,785,66603 66604 66614;Overland Park,913,66204 66210 66212
KY|Kentucky|Louisville,502,40202 40205 40207;Lexington,859,40502 40507 40508;Bowling Green,270,42101 42103
LA|Louisiana|New Orleans,504,70112 70115 70119;Baton Rouge,225,70802 70806 70808;Lafayette,337,70501 70503 70506
ME|Maine|Portland,207,04101 04102 04103;Bangor,207,04401;Lewiston,207,04240
MD|Maryland|Baltimore,410,21201 21202 21230;Annapolis,410,21401 21403;Rockville,301,20850 20852
MA|Massachusetts|Boston,617,02108 02116 02118;Worcester,508,01602 01608 01609;Springfield,413,01103 01105 01108
MI|Michigan|Detroit,313,48201 48226 48214;Grand Rapids,616,49503 49504 49506;Ann Arbor,734,48103 48104 48105
MN|Minnesota|Minneapolis,612,55401 55403 55408;Saint Paul,651,55101 55104 55105;Duluth,218,55802 55806 55812
MS|Mississippi|Jackson,601,39201 39202 39211;Gulfport,228,39501 39503 39507;Hattiesburg,601,39401 39402
MO|Missouri|Kansas City,816,64106 64108 64111;Saint Louis,314,63101 63104 63108;Columbia,573,65201 65203
MT|Montana|Billings,406,59101 59102;Missoula,406,59801 59802;Bozeman,406,59715 59718
NE|Nebraska|Omaha,402,68102 68104 68132;Lincoln,402,68502 68506 68508;Grand Island,308,68801 68803
NV|Nevada|Las Vegas,702,89101 89102 89104;Reno,775,89501 89502 89509;Henderson,702,89014 89015 89052
NH|New Hampshire|Manchester,603,03101 03103 03104;Concord,603,03301 03303;Nashua,603,03060 03063 03064
NJ|New Jersey|Newark,973,07102 07104 07105;Jersey City,201,07302 07306 07307;Trenton,609,08608 08611 08618
NM|New Mexico|Albuquerque,505,87102 87106 87110;Santa Fe,505,87501 87505;Las Cruces,575,88001 88005
NY|New York|New York,212,10001 10003 10011 10016;Buffalo,716,14201 14202 14209;Rochester,585,14604 14607 14620;Albany,518,12203 12206 12207
NC|North Carolina|Charlotte,704,28202 28204 28205;Raleigh,919,27601 27605 27608;Greensboro,336,27401 27403 27408
ND|North Dakota|Fargo,701,58102 58103;Bismarck,701,58501 58503;Grand Forks,701,58201 58203
OH|Ohio|Columbus,614,43215 43201 43206;Cleveland,216,44113 44114 44115;Cincinnati,513,45202 45208 45219
OK|Oklahoma|Oklahoma City,405,73102 73103 73106;Tulsa,918,74103 74104 74120;Norman,405,73069 73072
OR|Oregon|Portland,503,97205 97209 97214;Salem,503,97301 97302;Eugene,541,97401 97403 97405
PA|Pennsylvania|Philadelphia,215,19103 19106 19147;Pittsburgh,412,15213 15219 15232;Harrisburg,717,17101 17102 17104
RI|Rhode Island|Providence,401,02903 02906 02909;Warwick,401,02886 02888 02889;Newport,401,02840
SC|South Carolina|Charleston,843,29401 29403 29407;Columbia,803,29201 29205 29206;Greenville,864,29601 29605 29607
SD|South Dakota|Sioux Falls,605,57103 57104 57105;Rapid City,605,57701 57702;Aberdeen,605,57401
TN|Tennessee|Nashville,615,37203 37206 37212;Memphis,901,38103 38104 38111;Knoxville,865,37902 37916 37919
TX|Texas|Austin,512,78701 78704 78745;Dallas,214,75201 75204 75219;Houston,713,77002 77006 77019;San Antonio,210,78205 78209 78212;El Paso,915,79901 79902 79912
UT|Utah|Salt Lake City,801,84102 84105 84111;Provo,801,84601 84604;St George,435,84770 84790
VT|Vermont|Burlington,802,05401 05408;Montpelier,802,05602;Rutland,802,05701
VA|Virginia|Richmond,804,23219 23220 23221;Virginia Beach,757,23451 23452 23454;Arlington,703,22201 22204 22209
WA|Washington|Seattle,206,98101 98103 98109;Spokane,509,99201 99203 99205;Tacoma,253,98402 98405 98406
WV|West Virginia|Charleston,304,25301 25302 25311;Morgantown,304,26501 26505;Huntington,304,25701 25705
WI|Wisconsin|Milwaukee,414,53202 53204 53211;Madison,608,53703 53705 53711;Green Bay,920,54301 54303
WY|Wyoming|Cheyenne,307,82001 82009;Casper,307,82601 82604;Laramie,307,82070 82072`,
GB: `|England|London,,SE1 E1 N1 W2 SW4 NW3;Manchester,,M1 M4 M14 M20;Birmingham,,B1 B5 B15 B29;Leeds,,LS1 LS6 LS11;Liverpool,,L1 L8 L18;Bristol,,BS1 BS6 BS8;Sheffield,,S1 S7 S10;Newcastle upon Tyne,,NE1 NE2 NE6;Nottingham,,NG1 NG7;Southampton,,SO14 SO17;Cambridge,,CB1 CB4;Oxford,,OX1 OX4
|Scotland|Glasgow,,G1 G12 G41;Edinburgh,,EH1 EH3 EH9;Aberdeen,,AB10 AB24;Dundee,,DD1 DD4
|Wales|Cardiff,,CF10 CF11 CF24;Swansea,,SA1 SA2;Newport,,NP19 NP20
|Northern Ireland|Belfast,,BT1 BT7 BT9;Londonderry,,BT47 BT48`,
CA: `ON|Ontario|Toronto,416,M5V M4Y M6G M5A;Ottawa,613,K1P K1N K1S;Mississauga,905,L5B L5M;Hamilton,905,L8P L8N
QC|Quebec|Montréal,514,H2X H3A H2J H4C;Québec,418,G1R G1K;Laval,450,H7N H7S
BC|British Columbia|Vancouver,604,V6B V6E V5K V6K;Victoria,250,V8W V8V;Surrey,604,V3T V3S
AB|Alberta|Calgary,403,T2P T2R T2N;Edmonton,780,T5J T6E T5K;Red Deer,403,T4N
MB|Manitoba|Winnipeg,204,R3C R3B R3M;Brandon,204,R7A
SK|Saskatchewan|Saskatoon,306,S7K S7N;Regina,306,S4P S4S
NS|Nova Scotia|Halifax,902,B3J B3H B3K
NB|New Brunswick|Moncton,506,E1C;Fredericton,506,E3B;Saint John,506,E2L
NL|Newfoundland and Labrador|St. John's,709,A1C A1B
PE|Prince Edward Island|Charlottetown,902,C1A`,
AU: `NSW|New South Wales|Sydney,,2000;Surry Hills,,2010;Parramatta,,2150;Newcastle,,2300;Wollongong,,2500
VIC|Victoria|Melbourne,,3000;Fitzroy,,3065;Richmond,,3121;St Kilda,,3182;Geelong,,3220
QLD|Queensland|Brisbane City,,4000;Fortitude Valley,,4006;Southport,,4215;Townsville,,4810;Cairns,,4870
WA|Western Australia|Perth,,6000;Northbridge,,6003;Fremantle,,6160;Joondalup,,6027
SA|South Australia|Adelaide,,5000;North Adelaide,,5006;Glenelg,,5045;Mount Gambier,,5290
TAS|Tasmania|Hobart,,7000;Sandy Bay,,7005;Launceston,,7250
NT|Northern Territory|Darwin,,0800;Alice Springs,,0870
ACT|Australian Capital Territory|Canberra,,2601;Braddon,,2612;Belconnen,,2617`,
DE: `|Baden-Württemberg|Stuttgart,,70173 70176 70178;Karlsruhe,,76133 76135;Freiburg im Breisgau,,79098 79100
|Bayern|München,,80331 80333 80469;Nürnberg,,90402 90403;Augsburg,,86150 86152
|Berlin|Berlin,,10115 10245 10405 10961
|Brandenburg|Potsdam,,14467 14469
|Bremen|Bremen,,28195 28203
|Hamburg|Hamburg,,20095 20146 22765
|Hessen|Frankfurt am Main,,60311 60313 60325;Wiesbaden,,65183 65185
|Mecklenburg-Vorpommern|Rostock,,18055 18057
|Niedersachsen|Hannover,,30159 30161;Braunschweig,,38100 38102
|Nordrhein-Westfalen|Köln,,50667 50674 50823;Düsseldorf,,40213 40215;Dortmund,,44135 44137
|Rheinland-Pfalz|Mainz,,55116 55118
|Saarland|Saarbrücken,,66111 66113
|Sachsen|Leipzig,,04109 04275;Dresden,,01067 01097
|Sachsen-Anhalt|Magdeburg,,39104 39108
|Schleswig-Holstein|Kiel,,24103 24105;Lübeck,,23552 23564
|Thüringen|Erfurt,,99084 99096`,
FR: `|Île-de-France|Paris,,75001 75004 75011 75015
|Auvergne-Rhône-Alpes|Lyon,,69001 69003 69007;Grenoble,,38000 38100
|Provence-Alpes-Côte d'Azur|Marseille,,13001 13006 13008;Nice,,06000 06100 06300
|Occitanie|Toulouse,,31000 31200 31400;Montpellier,,34000 34090
|Nouvelle-Aquitaine|Bordeaux,,33000 33800;Limoges,,87000
|Pays de la Loire|Nantes,,44000 44100;Angers,,49000 49100
|Hauts-de-France|Lille,,59000 59800;Amiens,,80000
|Grand Est|Strasbourg,,67000 67100;Reims,,51100;Metz,,57000 57070
|Bretagne|Rennes,,35000 35700;Brest,,29200
|Normandie|Rouen,,76000 76100;Caen,,14000
|Bourgogne-Franche-Comté|Dijon,,21000;Besançon,,25000
|Centre-Val de Loire|Tours,,37000 37100;Orléans,,45000 45100
|Corse|Ajaccio,,20000 20090`,
ES: `|Comunidad de Madrid|Madrid,,28004 28013 28015;Alcalá de Henares,,28801 28802
|Cataluña|Barcelona,,08002 08008 08025;Girona,,17001 17002
|Comunidad Valenciana|Valencia,,46002 46004 46010;Alicante,,03001 03003
|Andalucía|Sevilla,,41001 41003 41010;Málaga,,29001 29005;Granada,,18001 18009
|Aragón|Zaragoza,,50001 50006
|País Vasco|Bilbao,,48001 48009;Vitoria-Gasteiz,,01001 01005
|Galicia|A Coruña,,15001 15003;Vigo,,36201 36202
|Castilla y León|Valladolid,,47001 47002;Salamanca,,37001 37002
|Región de Murcia|Murcia,,30001 30003
|Islas Baleares|Palma,,07001 07003
|Canarias|Las Palmas de Gran Canaria,,35001 35002
|Principado de Asturias|Oviedo,,33001 33002
|Navarra|Pamplona,,31001 31002
|Cantabria|Santander,,39001 39003
|Castilla-La Mancha|Toledo,,45001;Albacete,,02001
|Extremadura|Badajoz,,06001 06002
|La Rioja|Logroño,,26001 26002`,
};

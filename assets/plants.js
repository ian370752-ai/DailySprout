const PLANTS=[
    {id:'daisy',name:'雏菊',latin:'Bellis perennis',cat:'花卉',desc:'白色舌状花瓣围绕金黄花盘，是田野里最朴素的一束日光。'},
    {id:'sunflower',name:'向日葵',latin:'Helianthus annuus',cat:'花卉',desc:'硕大花盘随光转动，金色花瓣层层舒展，叶面宽厚带茸光。'},
    {id:'strawberry',name:'草莓',latin:'Fragaria × ananassa',cat:'果蔬',desc:'三出复叶锯齿分明，白花落后果实渐染红艳，表面缀满细籽。'},
    {id:'tulip',name:'郁金香',latin:'Tulipa gesneriana',cat:'花卉',desc:'杯状花冠挺立于宽阔剑形叶间，春日最利落的一笔色彩。'},
    {id:'rose',name:'玫瑰',latin:'Rosa rugosa',cat:'花卉',desc:'层叠卷曲的花瓣与羽状锯齿叶，茎上细刺勾勒出古典园艺气质。'},
    {id:'lavender',name:'薰衣草',latin:'Lavandula angustifolia',cat:'香草',desc:'灰绿色细叶簇生基部，紫蓝花穗层层叠出干燥而安静的香气。'},
    {id:'tomato',name:'番茄',latin:'Solanum lycopersicum',cat:'果蔬',desc:'羽状复叶间开星形小黄花，青果渐渐饱满成圆润的红。'},
    {id:'mint',name:'薄荷',latin:'Mentha spicata',cat:'香草',desc:'方形茎节上叶片两两对生，锯齿边缘透着清冽的凉意。'},
    {id:'blueberry',name:'蓝莓',latin:'Vaccinium corymbosum',cat:'果蔬',desc:'细枝上生着椭圆小叶与铃状白花，果面覆一层朦胧果粉。'},
    {id:'dandelion',name:'蒲公英',latin:'Taraxacum officinale',cat:'花卉',desc:'基生叶呈羽状深裂，金黄小花终会化作一触即散的白色绒球。'},
    {id:'lily',name:'百合',latin:'Lilium brownii',cat:'花卉',desc:'六瓣花被向外反卷，修长花蕊探出，鳞茎植物特有的清雅。'},
    {id:'lotus',name:'荷花',latin:'Nelumbo nucifera',cat:'花卉',desc:'圆盾状荷叶挺出水面，粉白花瓣层层舒展，中心藏着莲蓬。'},
    {id:'bellflower',name:'风铃草',latin:'Campanula medium',cat:'花卉',desc:'细长分枝上垂挂蓝紫色钟形小花，仿佛风过时会轻轻作响。'},
    {id:'cornflower',name:'矢车菊',latin:'Centaurea cyanus',cat:'花卉',desc:'蓝色流苏状花冠纤细而醒目，瘦长的茎叶自带田野野趣。'},
    {id:'hydrangea',name:'绣球',latin:'Hydrangea macrophylla',cat:'花卉',desc:'大而圆的花球由无数四瓣小花聚成，花色随土壤酸碱悄然变化。'},
    {id:'cactus',name:'仙人掌',latin:'Opuntia ficus-indica',cat:'多肉',desc:'扁平肉质茎节层层叠生，细刺之间开出明艳的橘红花与浆果。'},
    {id:'ginkgo',name:'银杏',latin:'Ginkgo biloba',cat:'林木',desc:'扇形叶片带着优雅的二叉脉序，入秋时整株染成温柔的金黄。'},
    {id:'maple',name:'枫树',latin:'Acer palmatum',cat:'林木',desc:'掌状裂叶层层展开，由嫩绿渐转绯红，翅果成熟后旋转飘落。'},
    {id:'wheat',name:'小麦',latin:'Triticum aestivum',cat:'禾本',desc:'细长叶片扶着挺立的麦秆，饱满麦穗带着整齐芒刺渐次转金。'},
    {id:'lilyvalley',name:'铃兰',latin:'Convallaria majalis',cat:'花卉',desc:'宽阔椭圆叶脉纹清晰，弯拱花葶上悬着一串洁白小铃铛。'},
    {id:'sakura',name:'樱花',latin:'Prunus serrulata',cat:'花卉',vol:2,desc:'细长枝条缀满淡粉五瓣花，花心微红、金蕊轻颤，嫩叶锯齿带暖金边。'},
    {id:'peony',name:'牡丹',latin:'Paeonia suffruticosa',cat:'花卉',vol:2,desc:'层叠花瓣如绸缎般舒展，羽状裂叶托起雍容花冠，是自古典走来的富丽。'},
    {id:'iris',name:'鸢尾',latin:'Iris germanica',cat:'花卉',vol:2,desc:'三瓣上举、三瓣下垂，紫色垂瓣缀金黄髯毛，剑形叶挺拔利落。'},
    {id:'carnation',name:'康乃馨',latin:'Dianthus caryophyllus',cat:'花卉',vol:2,desc:'花瓣边缘细密如流苏锯齿，灰绿线形叶裹着温柔的珊瑚粉。'},
    {id:'jasmine',name:'茉莉',latin:'Jasminum sambac',cat:'花卉',vol:2,desc:'对生浓绿卵叶间，乳白小花卷曲成星，夜色里香气最清甜。'},
    {id:'wisteria',name:'紫藤',latin:'Wisteria sinensis',cat:'花卉',vol:2,desc:'木质藤蔓上垂落紫蓝蝶形花串，羽状叶间自带流动的风姿。'},
    {id:'poppy',name:'虞美人',latin:'Papaver rhoeas',cat:'花卉',vol:2,desc:'四片绯红薄瓣皱如绢纸，深色花心与纤细羽叶衬出田野的烈烈生机。'},
    {id:'dahlia',name:'大丽花',latin:'Dahlia pinnata',cat:'花卉',vol:2,desc:'层层尖瓣向心卷叠，珊瑚橙渐染金黄瓣尖，丰盛而有秩序。'},
    {id:'calla',name:'马蹄莲',latin:'Zantedeschia aethiopica',cat:'花卉',vol:2,desc:'纯净白色佛焰苞卷成漏斗，护着金黄肉穗，箭形叶脉纹清朗。'},
    {id:'forgetmenot',name:'勿忘我',latin:'Myosotis sylvatica',cat:'花卉',vol:2,desc:'卷曲花序上点点天蓝小花，鹅黄花眼清澈，像散落的细碎星光。'},
    {id:'grape',name:'葡萄',latin:'Vitis vinifera',cat:'果蔬',vol:2,desc:'掌状裂叶与卷须相伴，紫蓝果串覆一层朦胧果粉，秋日最饱满的垂挂。'},
    {id:'cherry',name:'樱桃',latin:'Prunus avium',cat:'果蔬',vol:2,desc:'细长果柄垂下红亮圆果，椭圆锯齿叶与早春白粉花同枝。'},
    {id:'lemon',name:'柠檬',latin:'Citrus limon',cat:'果蔬',vol:2,desc:'革质亮绿叶间开五瓣白花，金黄果实表皮细腻，带着明快的清香。'},
    {id:'pomegranate',name:'石榴',latin:'Punica granatum',cat:'果蔬',vol:2,desc:'狭长亮绿叶间燃起朱红喇叭花，顶端冠形萼片托出饱满红果。'},
    {id:'pumpkin',name:'南瓜',latin:'Cucurbita moschata',cat:'果蔬',vol:2,desc:'宽大掌状叶与卷须铺展，橙红纵棱瓜果静卧土上，配一朵金黄喇叭花。'},
    {id:'rosemary',name:'迷迭香',latin:'Salvia rosmarinus',cat:'香草',vol:2,desc:'木质枝条密布灰绿针叶，叶腋间点缀淡蓝紫唇形小花，干燥而清冽。'},
    {id:'basil',name:'罗勒',latin:'Ocimum basilicum',cat:'香草',vol:2,desc:'方形茎上碧绿卵叶两两对生，叶面微鼓泛光，顶端抽出白色小花穗。'},
    {id:'aloe',name:'芦荟',latin:'Aloe vera',cat:'多肉',vol:2,desc:'蓝绿肉质剑叶围成莲座，叶缘细齿带暖金光，高茎顶端擎起橘黄花序。'},
    {id:'fern',name:'蕨类',latin:'Nephrolepis exaltata',cat:'林木',vol:2,desc:'羽状复叶向四方舒展，小羽片整齐排列，基部卷曲的嫩芽尚未展开。'},
    {id:'corn',name:'玉米',latin:'Zea mays',cat:'禾本',vol:2,desc:'高挺节秆上长叶弯垂，金黄籽粒排列齐整，顶端扬起丝状雄穗。'}
  ];
  PLANTS.forEach(p=>{p.vol=p.vol||1});
  const STAGES=['萌芽','生长','开花','成熟'];
  const img=(p,s)=>`images/${p.id}_s${s}.jpg`;

// Persisted IDs 3–6 belong to companions. Keep the atlas order append-only.
const plantIDs=PLANTS.map((p,n)=>n<3?n:n+4)
const isPlant=id=>plantIDs.includes(id)
const isPet=id=>[3,4,5,6].includes(id)
const species=id=>PLANTS[plantIDs.indexOf(id)]

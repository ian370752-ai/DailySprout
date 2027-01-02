// Visible crown and soil rows per original 960px painting, in stage order.
const PLANTS=[
    {id:'daisy',bounds:[[335,685],[279,751],[204,839],[215,838]],name:'雏菊',english:'Daisy',latin:'Bellis perennis',cat:'花卉',desc:'白色舌状花瓣围绕金黄花盘，是田野里最朴素的一束日光。'},
    {id:'sunflower',bounds:[[334,700],[98,910],[86,910],[94,909]],name:'向日葵',english:'Sunflower',latin:'Helianthus annuus',cat:'花卉',desc:'硕大花盘随光转动，金色花瓣层层舒展，叶面宽厚带茸光。'},
    {id:'strawberry',bounds:[[355,693],[192,839],[181,838],[181,838]],name:'草莓',english:'Strawberry',latin:'Fragaria × ananassa',cat:'果蔬',desc:'三出复叶锯齿分明，白花落后果实渐染红艳，表面缀满细籽。'},
    {id:'tulip',bounds:[[275,756],[107,906],[121,907],[123,905]],name:'郁金香',english:'Tulip',latin:'Tulipa gesneriana',cat:'花卉',desc:'杯状花冠挺立于宽阔剑形叶间，春日最利落的一笔色彩。'},
    {id:'rose',bounds:[[301,707],[128,886],[203,886],[113,886]],name:'玫瑰',english:'Rose',latin:'Rosa rugosa',cat:'花卉',desc:'层叠卷曲的花瓣与羽状锯齿叶，茎上细刺勾勒出古典园艺气质。'},
    {id:'lavender',bounds:[[338,722],[96,891],[91,891],[93,890]],name:'薰衣草',english:'Lavender',latin:'Lavandula angustifolia',cat:'香草',desc:'灰绿色细叶簇生基部，紫蓝花穗层层叠出干燥而安静的香气。'},
    {id:'tomato',bounds:[[349,688],[99,894],[98,893],[99,893]],name:'番茄',english:'Tomato',latin:'Solanum lycopersicum',cat:'果蔬',desc:'羽状复叶间开星形小黄花，青果渐渐饱满成圆润的红。'},
    {id:'mint',bounds:[[344,721],[95,905],[73,904],[74,903]],name:'薄荷',english:'Mint',latin:'Mentha spicata',cat:'香草',desc:'方形茎节上叶片两两对生，锯齿边缘透着清冽的凉意。'},
    {id:'blueberry',bounds:[[292,755],[75,890],[75,890],[77,889]],name:'蓝莓',english:'Blueberry',latin:'Vaccinium corymbosum',cat:'果蔬',desc:'细枝上生着椭圆小叶与铃状白花，果面覆一层朦胧果粉。'},
    {id:'dandelion',bounds:[[340,683],[210,870],[153,870],[153,870]],name:'蒲公英',english:'Dandelion',latin:'Taraxacum officinale',cat:'花卉',desc:'基生叶呈羽状深裂，金黄小花终会化作一触即散的白色绒球。'},
    {id:'lily',bounds:[[300,708],[69,916],[70,916],[68,915]],name:'百合',english:'Lily',latin:'Lilium brownii',cat:'花卉',desc:'六瓣花被向外反卷，修长花蕊探出，鳞茎植物特有的清雅。'},
    {id:'lotus',bounds:[[297,804],[132,878],[119,880],[120,879]],name:'荷花',english:'Lotus',latin:'Nelumbo nucifera',cat:'花卉',desc:'圆盾状荷叶挺出水面，粉白花瓣层层舒展，中心藏着莲蓬。'},
    {id:'bellflower',bounds:[[369,689],[91,897],[77,897],[95,897]],name:'风铃草',english:'Bellflower',latin:'Campanula medium',cat:'花卉',desc:'细长分枝上垂挂蓝紫色钟形小花，仿佛风过时会轻轻作响。'},
    {id:'cornflower',bounds:[[347,682],[108,890],[91,890],[93,889]],name:'矢车菊',english:'Cornflower',latin:'Centaurea cyanus',cat:'花卉',desc:'蓝色流苏状花冠纤细而醒目，瘦长的茎叶自带田野野趣。'},
    {id:'hydrangea',bounds:[[327,729],[203,840],[177,841],[186,841]],name:'绣球',english:'Hydrangea',latin:'Hydrangea macrophylla',cat:'花卉',desc:'大而圆的花球由无数四瓣小花聚成，花色随土壤酸碱悄然变化。'},
    {id:'cactus',bounds:[[377,663],[132,878],[120,877],[118,880]],name:'仙人掌',english:'Cactus',latin:'Opuntia ficus-indica',cat:'多肉',desc:'扁平肉质茎节层层叠生，细刺之间开出明艳的橘红花与浆果。'},
    {id:'ginkgo',bounds:[[442,796],[210,891],[97,891],[98,891]],name:'银杏',english:'Ginkgo',latin:'Ginkgo biloba',cat:'林木',desc:'扇形叶片带着优雅的二叉脉序，入秋时整株染成温柔的金黄。'},
    {id:'maple',bounds:[[228,823],[127,883],[124,882],[123,883]],name:'枫树',english:'Maple',latin:'Acer palmatum',cat:'林木',desc:'掌状裂叶层层展开，由嫩绿渐转绯红，翅果成熟后旋转飘落。'},
    {id:'wheat',bounds:[[238,754],[108,895],[123,895],[128,894]],name:'小麦',english:'Wheat',latin:'Triticum aestivum',cat:'禾本',desc:'细长叶片扶着挺立的麦秆，饱满麦穗带着整齐芒刺渐次转金。'},
    {id:'lilyvalley',bounds:[[256,753],[139,872],[139,871],[144,870]],name:'铃兰',english:'Lily of the Valley',latin:'Convallaria majalis',cat:'花卉',desc:'宽阔椭圆叶脉纹清晰，弯拱花葶上悬着一串洁白小铃铛。'},
    {id:'sakura',bounds:[[290,789],[95,890],[86,891],[87,890]],name:'樱花',english:'Cherry Blossom',latin:'Prunus serrulata',cat:'花卉',desc:'细长枝条缀满淡粉五瓣花，花心微红、金蕊轻颤，嫩叶锯齿带暖金边。'},
    {id:'peony',bounds:[[339,697],[218,852],[144,890],[145,889]],name:'牡丹',english:'Peony',latin:'Paeonia suffruticosa',cat:'花卉',desc:'层叠花瓣如绸缎般舒展，羽状裂叶托起雍容花冠，是自古典走来的富丽。'},
    {id:'iris',bounds:[[307,749],[92,903],[132,903],[92,901]],name:'鸢尾',english:'Iris',latin:'Iris germanica',cat:'花卉',desc:'三瓣上举、三瓣下垂，紫色垂瓣缀金黄髯毛，剑形叶挺拔利落。'},
    {id:'carnation',bounds:[[363,707],[128,891],[163,890],[130,891]],name:'康乃馨',english:'Carnation',latin:'Dianthus caryophyllus',cat:'花卉',desc:'花瓣边缘细密如流苏锯齿，灰绿线形叶裹着温柔的珊瑚粉。'},
    {id:'jasmine',bounds:[[350,725],[314,770],[157,857],[144,857]],name:'茉莉',english:'Jasmine',latin:'Jasminum sambac',cat:'花卉',desc:'对生浓绿卵叶间，乳白小花卷曲成星，夜色里香气最清甜。'},
    {id:'wisteria',bounds:[[342,756],[66,908],[69,908],[69,908]],name:'紫藤',english:'Wisteria',latin:'Wisteria sinensis',cat:'花卉',desc:'木质藤蔓上垂落紫蓝蝶形花串，羽状叶间自带流动的风姿。'},
    {id:'poppy',bounds:[[336,746],[125,901],[75,900],[76,900]],name:'虞美人',english:'Corn Poppy',latin:'Papaver rhoeas',cat:'花卉',desc:'四片绯红薄瓣皱如绢纸，深色花心与纤细羽叶衬出田野的烈烈生机。'},
    {id:'dahlia',bounds:[[326,711],[106,898],[118,897],[93,897]],name:'大丽花',english:'Dahlia',latin:'Dahlia pinnata',cat:'花卉',desc:'层层尖瓣向心卷叠，珊瑚橙渐染金黄瓣尖，丰盛而有秩序。'},
    {id:'calla',bounds:[[313,745],[153,886],[131,893],[132,891]],name:'马蹄莲',english:'Calla Lily',latin:'Zantedeschia aethiopica',cat:'花卉',desc:'纯净白色佛焰苞卷成漏斗，护着金黄肉穗，箭形叶脉纹清朗。'},
    {id:'forgetmenot',bounds:[[347,713],[230,800],[133,870],[133,870]],name:'勿忘我',english:'Forget-me-not',latin:'Myosotis sylvatica',cat:'花卉',desc:'卷曲花序上点点天蓝小花，鹅黄花眼清澈，像散落的细碎星光。'},
    {id:'grape',bounds:[[392,693],[93,891],[93,890],[94,890]],name:'葡萄',english:'Grape',latin:'Vitis vinifera',cat:'果蔬',desc:'掌状裂叶与卷须相伴，紫蓝果串覆一层朦胧果粉，秋日最饱满的垂挂。'},
    {id:'cherry',bounds:[[322,750],[71,896],[71,896],[73,895]],name:'樱桃',english:'Cherry',latin:'Prunus avium',cat:'果蔬',desc:'细长果柄垂下红亮圆果，椭圆锯齿叶与早春白粉花同枝。'},
    {id:'lemon',bounds:[[284,731],[77,887],[76,888],[75,887]],name:'柠檬',english:'Lemon',latin:'Citrus limon',cat:'果蔬',desc:'革质亮绿叶间开五瓣白花，金黄果实表皮细腻，带着明快的清香。'},
    {id:'pomegranate',bounds:[[295,771],[130,834],[81,881],[82,882]],name:'石榴',english:'Pomegranate',latin:'Punica granatum',cat:'果蔬',desc:'狭长亮绿叶间燃起朱红喇叭花，顶端冠形萼片托出饱满红果。'},
    {id:'pumpkin',bounds:[[306,715],[143,839],[144,839],[145,840]],name:'南瓜',english:'Pumpkin',latin:'Cucurbita moschata',cat:'果蔬',desc:'宽大掌状叶与卷须铺展，橙红纵棱瓜果静卧土上，配一朵金黄喇叭花。'},
    {id:'rosemary',bounds:[[330,735],[158,824],[111,877],[97,882]],name:'迷迭香',english:'Rosemary',latin:'Salvia rosmarinus',cat:'香草',desc:'木质枝条密布灰绿针叶，叶腋间点缀淡蓝紫唇形小花，干燥而清冽。'},
    {id:'basil',bounds:[[359,697],[251,797],[127,868],[103,870]],name:'罗勒',english:'Basil',latin:'Ocimum basilicum',cat:'香草',desc:'方形茎上碧绿卵叶两两对生，叶面微鼓泛光，顶端抽出白色小花穗。'},
    {id:'aloe',bounds:[[409,706],[336,790],[107,878],[107,878]],name:'芦荟',english:'Aloe',latin:'Aloe vera',cat:'多肉',desc:'蓝绿肉质剑叶围成莲座，叶缘细齿带暖金光，高茎顶端擎起橘黄花序。'},
    {id:'fern',bounds:[[148,855],[148,855],[148,855],[148,855]],name:'蕨类',english:'Fern',latin:'Nephrolepis exaltata',cat:'林木',desc:'羽状复叶向四方舒展，小羽片整齐排列，基部卷曲的嫩芽尚未展开。'},
    {id:'corn',bounds:[[98,914],[98,914],[98,914],[98,914]],name:'玉米',english:'Corn',latin:'Zea mays',cat:'禾本',desc:'高挺节秆上长叶弯垂，金黄籽粒排列齐整，顶端扬起丝状雄穗。'}
  ];
  const STAGES=['萌芽','生长','开花','成熟'];
  const img=(p,s)=>`plant_${p.id}_s${s}.jpg`;

// Persisted IDs 3–6 belong to companions. Keep the atlas order append-only.
const plantIDs=PLANTS.map((p,n)=>n<3?n:n<40?n+4:n+13)
const isPlant=id=>plantIDs.includes(id)
const petIDs=[3,4,5,6,44,45,46,47,48,49,50,51,52]
const isPet=id=>petIDs.includes(id)
const petImage=(id,pose='')=>'pet'+id+pose+(id<7?'.png':'.webp')
const species=id=>PLANTS[plantIDs.indexOf(id)]

// Android can fail to resolve a local file in either HTML or an SVG scene.
function retryPlant(event){
 const node=event.target
 if(!node.isConnected)return
 const attr=node.localName==='image'?'href':'src'
 const file=node.getAttribute(attr)
 if(!/^plant_[a-z]+_s[0-3][.]jpg$/.test(file))return
 const data=window.Android?.plantImage?.(file)
 if(data)node.setAttribute(attr,data)
}

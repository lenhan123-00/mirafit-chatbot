/* DỮ LIỆU MẪU — sửa tên, giá, ảnh sản phẩm tại đây */
const PHOTO = {dress:"../images/tryon/linh-shirt-dress.png",blazer:"../images/tryon/linh-cardigan-brown-trousers.png",knit:"../images/tryon/linh-jeans.png",skirt:"../images/tryon/linh-skirt.png",cardigan:"../images/tryon/linh-cardigan-brown-trousers.png",bag:"../images/tryon/vy-skirt.png",result:"../images/tryon/vy-skirt.png",vy:"../images/tryon/vy-base.png",mai:"../images/tryon/mai-base.png",teeRef:null,jeansRef:null,pantsRef:null};
const COLORS = {
  kem:{n:'Kem ngà',h:'#F3EBDD'}, dao:{n:'Hồng đào',h:'#FEC8BA'}, berry:{n:'Đỏ berry',h:'#7E0F31'},
  nau:{n:'Nâu đậm',h:'#4A342C'}, den:{n:'Đen than',h:'#1C1C18'}, reu:{n:'Xanh rêu',h:'#006437'}, denim:{n:'Xanh denim',h:'#5E7897'}
};
const CATS = {vay:'Váy & Đầm', ao:'Áo & Blazer', quan:'Quần', 'phu-kien':'Phụ kiện'};
const OCCS = {'hang-ngay':'Hằng ngày','di-choi':'Đi chơi','cong-so':'Công sở'};
const STD = ['XS','S','M','L','XL'], ONE = ['Một cỡ'];
function P(id,name,price,cat,occ,shape,colors,date,sold,badge,material,desc,photo,sizes){
  return {id,name,price,cat,occ,shape,colors,date,sold,badge,material,desc,photo:photo?PHOTO[photo]:null,referenceImage:['teeRef','jeansRef','pantsRef','dress','blazer','knit','skirt','cardigan','bag'].includes(photo),sizes:sizes||STD};
}
const PRODUCTS = [
 P('dam-linen','Đầm Midi Linen Cổ Vuông',429000,'vay',['di-choi'],'dress',['kem','dao','berry'],18,210,'Mới','70% Linen pha 30% Tencel','Thiết kế cổ vuông tôn xương quai xanh kết hợp phần eo chiết nhẹ và tùng váy midi xòe tự nhiên. Ít nhăn, thấm hút mồ hôi tốt cho khí hậu Việt Nam.','dress'),
 P('blazer-dao','Blazer Dáng Suông Hồng Đào',524000,'ao',['cong-so'],'blazer',['dao','kem'],12,320,'Bán chạy','Tuytsi pha viscose, lót lụa mềm','Blazer vai đứng nhẹ, dáng suông dễ khoác ngoài đầm hoặc phối quần tây đi làm.','blazer'),
 P('ao-yem','Áo Len Tăm Cổ Yếm Berry',320000,'ao',['di-choi'],'halter',['berry','den'],10,260,'Dễ phối','Len tăm cotton co giãn','Cổ yếm khoe bờ vai, chất len tăm ôm vừa phải cho buổi hẹn cuối tuần.','knit'),
 P('vay-xep-ly','Chân Váy Xếp Ly Dáng Chữ A',349000,'vay',['hang-ngay','cong-so'],'skirt',['kem','dao'],17,180,'Mới','Polyester tái chế giữ ly','Ly xếp đều, lưng cao tôn dáng, đi học hay đi làm đều gọn gàng.','skirt'),
 P('cardigan-kem','Áo Cardigan Len Lửng Kem',329000,'ao',['hang-ngay'],'cardigan',['kem','nau'],9,240,'Dễ phối','Len acrylic pha wool mềm','Dáng lửng tôn eo, cài nút trước, mặc đơn hay khoác ngoài đều xinh.','cardigan'),
 P('tui-berry','Túi Đeo Vai Da Berry',399000,'phu-kien',['di-choi'],'bag',['berry'],8,290,'Bán chạy','Da tổng hợp phủ mờ','Túi dáng hộp gọn, đủ chỗ cho điện thoại, ví và son.','bag',ONE),
 P('quan-suong','Quần Ống Suông Nâu',349000,'quan',['hang-ngay','cong-so'],'trousers',['nau','kem','den'],14,230,'Bán chạy','Kaki mềm pha spandex','Ống suông thẳng, lưng cao, kéo dài đôi chân mà vẫn thoải mái cả ngày.','pantsRef'),
 P('jeans-rong','Quần Jeans Ống Rộng',379000,'quan',['hang-ngay','di-choi'],'jeans',['denim','den'],16,340,'Bán chạy','100% cotton denim','Jeans ống rộng wash nhẹ, phối baby tee là có ngay set đi chơi.','jeansRef'),
 P('quan-tay','Quần Tây Lưng Cao',399000,'quan',['cong-so'],'trousers',['nau','den','kem'],6,150,'','Tuytsi ít nhăn','Đường ly sắc nét, form thanh lịch cho môi trường công sở.','pantsRef'),
 P('short-linen','Quần Short Linen',249000,'quan',['hang-ngay','di-choi'],'shorts',['kem','dao','reu'],15,120,'Mới','Linen pha cotton','Short lưng cao mát nhẹ cho ngày nắng.','teeRef'),
 P('vay-hai-day','Váy Mini Hai Dây Đào',329000,'vay',['di-choi'],'minidress',['dao','berry','den'],20,190,'Mới','Satin lụa mờ','Dây mảnh, tùng xòe nhẹ, nổi bật trong mọi tấm ảnh.','dress'),
 P('dam-so-mi','Đầm Sơ Mi Thắt Eo',449000,'vay',['cong-so','hang-ngay'],'shirtdress',['reu','kem','denim'],13,140,'','Cotton poplin','Cổ bẻ, đai eo tháo rời, chỉn chu chỉ với một món.','dress'),
 P('baby-tee','Áo Thun Baby Tee',179000,'ao',['hang-ngay'],'tee',['kem','dao','berry','den'],19,410,'Mới','Cotton gân co giãn','Form ôm gọn, cổ tròn, món cơ bản mặc cùng mọi thứ.','teeRef'),
 P('so-mi-no','Sơ Mi Lụa Cổ Nơ',349000,'ao',['cong-so'],'shirt',['nau','dao','kem'],11,170,'','Lụa nhân tạo','Nơ cổ mềm mại, tay phồng nhẹ, nữ tính mà vẫn chuyên nghiệp.','blazer'),
 P('hoodie-lung','Hoodie Lửng Mềm',299000,'ao',['hang-ngay'],'hoodie',['berry','reu','dao','den'],7,200,'','Nỉ bông cotton','Hoodie dáng lửng, lót bông nhẹ cho ngày se lạnh.','knit'),
 P('mu-bucket','Mũ Bucket Vải Canvas',159000,'phu-kien',['hang-ngay','di-choi'],'hat',['kem','den','berry'],5,130,'','Canvas cotton','Vành vừa phải, che nắng và hợp nhiều phong cách.',null,ONE),
 P('that-lung','Thắt Lưng Da Bản Nhỏ',129000,'phu-kien',['cong-so'],'belt',['nau','den'],4,90,'','Da tổng hợp','Khóa vàng mờ, tạo điểm nhấn cho vòng eo.',null,ONE),
 P('kep-no','Kẹp Tóc Nơ Satin',79000,'phu-kien',['di-choi','hang-ngay'],'bow',['kem','dao','berry','den'],3,280,'','Satin','Chiếc nơ nhỏ làm cả set đồ ngọt ngào hơn.',null,ONE)
];
/* Ảnh có sẵn được dùng làm ảnh tham khảo trong bản demo, không cam kết đúng hàng thực tế. */
['vay-hai-day','dam-so-mi','so-mi-no','hoodie-lung'].forEach(id=>{ const p=PRODUCTS.find(item=>item.id===id); if(p) p.referenceImage=true; });
/* Các ảnh sản phẩm khách gửi đã thay ảnh tham khảo cho những mẫu tương ứng. */
['dam-so-mi','baby-tee','vay-hai-day','so-mi-no','hoodie-lung','jeans-rong','short-linen','quan-tay','quan-suong','that-lung','kep-no'].forEach(id=>{ const p=PRODUCTS.find(item=>item.id===id); if(p) p.referenceImage=false; });

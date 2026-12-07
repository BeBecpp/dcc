-- =====================================================================
-- Reference data only. No fabricated organizational content: no news,
-- leaders, member counts, partners or statistics are inserted here.
-- Soum areas are computed from geoBoundaries MNG ADM2 (NSO / OCHA ROAP,
-- CC BY 3.0 IGO) and labelled as such in the UI.
-- =====================================================================

insert into public.soums (slug, name, council_name, area_km2, sort_order) values
  ('darkhan',    'Дархан',    'Дархан сумын Хүүхдийн зөвлөл',    102.1, 1),
  ('khongor',    'Хонгор',    'Хонгор сумын Хүүхдийн зөвлөл',    2622.3, 2),
  ('orkhon',     'Орхон',     'Орхон сумын Хүүхдийн зөвлөл',     442.2, 3),
  ('sharyn-gol', 'Шарын гол', 'Шарын гол сумын Хүүхдийн зөвлөл', 95.9, 4)
on conflict (slug) do nothing;

insert into public.news_categories (slug, name, sort_order) values
  ('announcements', 'Зарлал', 1),
  ('council-news', 'Зөвлөлийн мэдээ', 2),
  ('events', 'Арга хэмжээ', 3),
  ('projects', 'Төсөл, санаачилга', 4),
  ('rights', 'Хүүхдийн эрх', 5)
on conflict (slug) do nothing;

insert into public.feature_flags (key, enabled, description, locked) values
  ('ai_assistant', false, 'AI туслах «Дуу». Байгууллагын нууцлалын зөвшөөрөл авсны дараа асаана.', false),
  ('feedback_form', true, 'Энгийн санал, хүсэлт хүлээн авах маягт.', false),
  ('membership_applications', false, 'Гишүүнчлэлийн өргөдөл хүлээн авах. Хуулийн хяналт, асран хамгаалагчийн зөвшөөрлийн журам батлагдсаны дараа асаана.', false),
  ('event_registration', false, 'Арга хэмжээнд онлайнаар бүртгүүлэх.', false),
  ('safeguarding_reporting', false, 'Хүүхэд хамгааллын хязгаарлагдмал мэдээллийн суваг. Насанд хүрэгчдийн хамгааллын баг батлагдаж ажиллах хүртэл ТҮГЖЭЭТЭЙ.', true),
  ('maintenance_mode', false, 'Олон нийтийн сайтыг засварын горимд шилжүүлэх.', false)
on conflict (key) do nothing;

insert into public.site_settings (key, value, is_public) values
  ('org.name', '"Дархан-Уул аймгийн Хүүхдийн Зөвлөл"', true),
  ('org.slogan', '"Тэгш оролцоо — Хязгааргүй боломж"', true),
  ('org.contact_email', 'null', true),
  ('org.contact_phone', 'null', true),
  ('org.facebook_url', 'null', true),
  ('org.address', 'null', true),
  ('home.sections', '["hero","announcements","map","events","projects","opportunities","news","impact","support","partners"]', true)
on conflict (key) do nothing;

-- Public, factual knowledge for the website assistant (links to site pages).
insert into public.ai_public_knowledge (title, content, source_url, status) values
  ('Яаралтай тусламж', 'Хэрэв та эсвэл өөр хүүхэд аюулд орсон бол яаралтай 102 (цагдаа) дугаарт залгана уу. Хүүхдийн тусламжийн утас 108 нь хүүхэд, гэр бүлд зориулсан үнэ төлбөргүй утас юм. Энэ вэбсайт яаралтай тусламжийн үйлчилгээ биш.', '/help', 'published'),
  ('Гишүүн болох', 'Гишүүнчлэлийн өргөдлийг «Нэгдэх» хуудаснаас өгнө. Өргөдөлд нэр, насны бүлэг, сум, сонирхол, яагаад нэгдэх хүсэлтэй байгаагаа бичнэ. 16-аас доош насны хүүхэд асран хамгаалагчийн зөвшөөрөлтэй байх шаардлагатай. Регистрийн дугаар, гэрийн хаяг асуухгүй.', '/join', 'published'),
  ('Санал хүсэлт илгээх', '«Санал хүсэлт» хуудаснаас зөвлөлд санаа, санал, гомдлоо нэрээ нууцлан илгээж болно. Илгээсний дараа мөрдөх код өгөгдөх бөгөөд түүгээр хариуг шалгана.', '/feedback', 'published'),
  ('Сумын зөвлөлүүд', 'Дархан-Уул аймаг нь Дархан, Хонгор, Орхон, Шарын гол гэсэн 4 сумтай. Сум бүрийн Хүүхдийн зөвлөлийн мэдээллийг «Сумын зөвлөлүүд» хуудаснаас харна.', '/councils', 'published'),
  ('Хувийн мэдээлэл', 'Энэ сайт зөвхөн шаардлагатай хамгийн бага мэдээллийг цуглуулна. AI туслахад хувийн болон эмзэг мэдээлэл бүү бичээрэй. Дэлгэрэнгүйг «Нууцлалын бодлого» хуудаснаас үзнэ үү.', '/privacy', 'published')
on conflict do nothing;

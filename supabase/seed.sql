-- Synthetic seed. Run only after provisioning the three demo auth users.
-- Never run against production or an unrelated Supabase project.
do $$
declare receiving_id uuid; field_id uuid; review_id uuid;
begin
  select id into receiving_id from public.profiles where id in (select id from auth.users where email = 'receiving@janaseva.example');
  select id into field_id from public.profiles where id in (select id from auth.users where email = 'field@janaseva.example');
  select id into review_id from public.profiles where id in (select id from auth.users where email = 'review@janaseva.example');
  if receiving_id is null or field_id is null or review_id is null then raise exception 'Provision demo accounts before running seed.sql'; end if;

  insert into public.complaints (reference_number, category, title, description, location, ward_number, households_affected, severity, priority_score, priority_level, priority_reason, current_state, assigned_officer_id, created_by, due_at, created_at)
  values
  ('SYN-0001','WATER_SHORTAGE','കുടിവെള്ള വിതരണം മുടങ്ങി','മൂന്ന് ദിവസമായി പ്രദേശത്ത് കുടിവെള്ള വിതരണം ലഭ്യമല്ല.','പൂവാർ ജംഗ്ഷൻ',4,85,5,88,'URGENT','Synthetic seed: severe shortage, many households and extended waiting time.','FIELD_VERIFICATION',field_id,receiving_id,timezone('utc',now()) + interval '1 day',timezone('utc',now()) - interval '3 days'),
  ('SYN-0002','WATER_LEAKAGE','പ്രധാന പൈപ്പ് ചോർച്ച','റോഡരികിലെ പ്രധാന പൈപ്പിൽ വലിയ ചോർച്ച കണ്ടെത്തി.','കഴക്കൂട്ടം മാർക്കറ്റ്',9,40,4,72,'HIGH','Synthetic seed: active leakage affecting supply and road safety.','FINAL_REVIEW',field_id,receiving_id,timezone('utc',now()) + interval '2 days',timezone('utc',now()) - interval '2 days'),
  ('SYN-0003','WATER_SHORTAGE','കുറഞ്ഞ ജലമർദ്ദം','രാവിലെ സമയത്ത് ജലമർദ്ദം വളരെ കുറവാണ്.','നേമം കോളനി',2,18,2,35,'MEDIUM','Synthetic seed: moderate impact with limited households.','SCRUTINY',null,receiving_id,timezone('utc',now()) + interval '5 days',timezone('utc',now()) - interval '1 day'),
  ('SYN-0004','WATER_LEAKAGE','വാൽവ് സമീപം ചോർച്ച','വാൽവിന് സമീപം ചെറിയ ചോർച്ച കാണുന്നു.','വട്ടിയൂർക്കാവ്',7,6,2,20,'LOW','Synthetic seed: small reported impact.','RECEIVED',null,receiving_id,timezone('utc',now()) + interval '7 days',timezone('utc',now()) - interval '4 hours'),
  ('SYN-0005','WATER_SHORTAGE','സ്കൂൾ പ്രദേശത്ത് ജലക്ഷാമം','സ്കൂളും സമീപത്തെ വീടുകളും വെള്ളമില്ലാതെ ബുദ്ധിമുട്ടുന്നു.','അട്ടിങ്ങൽ സ്കൂൾ റോഡ്',12,120,5,92,'URGENT','Synthetic seed: vulnerable community location and high household impact.','FINAL_REVIEW',field_id,receiving_id,timezone('utc',now()) + interval '1 day',timezone('utc',now()) - interval '4 days'),
  ('SYN-0006','WATER_LEAKAGE','വീടുകൾക്ക് സമീപം പൈപ്പ് പൊട്ടി','വീടുകളുടെ മുൻവശത്ത് വെള്ളം ഒഴുകുന്നു.','പട്ടം റെസിഡൻസി',3,22,3,48,'MEDIUM','Synthetic seed: moderate leakage with road access concern.','FIELD_VERIFICATION',field_id,receiving_id,timezone('utc',now()) + interval '3 days',timezone('utc',now()) - interval '2 days'),
  ('SYN-0007','WATER_SHORTAGE','ആഴ്ചയിൽ രണ്ട് ദിവസം വിതരണം','നിയമിത വിതരണം ലഭിക്കുന്നില്ല.','കിളിമാനൂർ',8,55,4,67,'HIGH','Synthetic seed: repeated shortage affecting a residential area.','SCRUTINY',null,receiving_id,timezone('utc',now()) + interval '2 days',timezone('utc',now()) - interval '30 hours'),
  ('SYN-0008','WATER_LEAKAGE','പാർക്കിന് സമീപം ചോർച്ച','പാർക്കിന് സമീപമുള്ള ചെറിയ പൈപ്പിൽ ചോർച്ചയുണ്ട്.','മ്യൂസിയം റോഡ്',5,10,2,25,'LOW','Synthetic seed: limited affected households.','RECEIVED',null,receiving_id,timezone('utc',now()) + interval '6 days',timezone('utc',now()) - interval '8 hours'),
  ('SYN-0009','WATER_SHORTAGE','കുടുംബങ്ങൾക്ക് ടാങ്കർ ആവശ്യം','വിതരണം പുനഃസ്ഥാപിക്കുന്നതുവരെ അടിയന്തര സഹായം വേണം.','നെടുമങ്ങാട്',15,70,5,84,'URGENT','Synthetic seed: urgent temporary supply request.','FIELD_VERIFICATION',field_id,receiving_id,timezone('utc',now()) + interval '1 day',timezone('utc',now()) - interval '5 days'),
  ('SYN-0010','WATER_LEAKAGE','വിതരണ ലൈൻ ചോർച്ച','വിതരണ ലൈനിൽ വെള്ളം പാഴാകുന്നു.','കരമന പാലം',6,34,3,51,'MEDIUM','Synthetic seed: material leakage requiring inspection.','FINAL_REVIEW',field_id,receiving_id,timezone('utc',now()) + interval '2 days',timezone('utc',now()) - interval '3 days'),
  ('SYN-0011','WATER_SHORTAGE','അപ്പാർട്ട്മെന്റിൽ വെള്ളമില്ല','രണ്ട് ദിവസമായി അപ്പാർട്ട്മെന്റിൽ വിതരണം മുടങ്ങി.','ഉള്ളൂർ',11,96,4,76,'HIGH','Synthetic seed: high household impact and waiting time.','RESOLVED',field_id,review_id,timezone('utc',now()) - interval '1 day',timezone('utc',now()) - interval '6 days'),
  ('SYN-0012','WATER_LEAKAGE','വഴിയരികിലെ ചോർച്ച','വഴിയരികിൽ വെള്ളം കെട്ടിക്കിടക്കുന്നു.','കേശവദാസപുരം',1,14,2,28,'LOW','Synthetic seed: low-severity leakage.','REJECTED',null,review_id,timezone('utc',now()) - interval '2 days',timezone('utc',now()) - interval '7 days')
  on conflict (reference_number) do nothing;
end $$;

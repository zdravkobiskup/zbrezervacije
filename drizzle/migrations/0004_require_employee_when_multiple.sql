CREATE OR REPLACE FUNCTION public.enforce_booking_employee()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_count int; v_only uuid;
BEGIN
  IF NEW.employee_id IS NOT NULL THEN
    IF NOT EXISTS (SELECT 1 FROM employees WHERE id = NEW.employee_id AND business_id = NEW.business_id) THEN
      RAISE EXCEPTION 'Odabrani zaposlenik ne pripada ovom obrtu';
    END IF;
    RETURN NEW;
  END IF;
  SELECT count(*), min(id::text)::uuid INTO v_count, v_only FROM employees
   WHERE business_id = NEW.business_id AND coalesce(is_active, true);
  IF v_count > 1 THEN
    RAISE EXCEPTION 'EMPLOYEE_REQUIRED: Odaberite zaposlenika za rezervaciju';
  ELSIF v_count = 1 THEN
    NEW.employee_id := v_only;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS enforce_booking_employee ON public.bookings;
CREATE TRIGGER enforce_booking_employee BEFORE INSERT ON public.bookings
FOR EACH ROW EXECUTE FUNCTION public.enforce_booking_employee();
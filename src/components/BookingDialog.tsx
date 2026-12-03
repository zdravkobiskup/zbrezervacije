import ServicePrices from "./ServicePrices";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Calendar } from "@/components/ui/calendar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format } from "date-fns";
import { hr } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { formatInTimeZone } from "date-fns-tz";
import { availableAppointments, workingHours, type BusyAppointment, type SlotEmployee } from "../../supabase/functions/_shared/appointment-slots";

interface Service {
  id: string;
  name: string;
  description: string;
  duration_minutes: number;
  price: number;
  base_price?: number | null;
  sale_price?: number | null;
  lowest_price_30d?: number | null;
}

interface Employee {
  id: string;
  name: string;
  color: string;
  working_hours: SlotEmployee["working_hours"];
  group_hours?: SlotEmployee["group_hours"];
}

interface BookingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  business: {
    id: string;
    name: string;
    working_hours?: any;
  };
  initialBooking?: { serviceId: string; employeeId: string | null; date: string; time: string };
}

const BookingDialog = ({ open, onOpenChange, business, initialBooking }: BookingDialogProps) => {
  const [services, setServices] = useState<Service[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedService, setSelectedService] = useState<string>("");
  const [selectedEmployee, setSelectedEmployee] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [notes, setNotes] = useState("");
  const [busyAppointments, setBusyAppointments] = useState<BusyAppointment[]>([]);
  const [availabilityLoading, setAvailabilityLoading] = useState(true);
  const [availabilityError, setAvailabilityError] = useState(false);
  const [employeesLoading, setEmployeesLoading] = useState(true);
  const [employeesError, setEmployeesError] = useState(false);

  useEffect(() => {
    if (open) {
      setBusyAppointments([]);
      Promise.all([loadServices(), loadEmployees()]).then(() => {
        if (initialBooking) {
          setSelectedService(initialBooking.serviceId);
          setSelectedEmployee(initialBooking.employeeId ?? "");
          setSelectedDate(new Date(`${initialBooking.date}T12:00:00`));
          setSelectedTime(initialBooking.time);
        }
      });
    }
  }, [open, business.id]);

  useEffect(() => {
    if (selectedDate && (employees.length === 0 || selectedEmployee)) {
      loadBookedSlots();
    }
  }, [selectedDate, business.id, selectedEmployee, employees.length]);

  // Real-time subscription for bookings
  useEffect(() => {
    if (!open || !selectedDate) return;

    const channel = supabase
      .channel('booking-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'bookings',
          filter: `business_id=eq.${business.id}`
        },
        () => {
          // Reload booked slots when any booking changes
          if (selectedDate && (employees.length === 0 || selectedEmployee)) {
            loadBookedSlots();
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [open, selectedDate, business.id, selectedEmployee, employees.length]);

  const loadServices = async () => {
    try {
      const { data, error } = await supabase
        .from("services")
        .select("*")
        .eq("business_id", business.id)
        .eq("is_active", true);

      if (error) throw error;
      setServices(data || []);
    } catch (error: any) {
      toast.error("Greška prilikom učitavanja usluga");
    }
  };

  const loadEmployees = async () => {
    setEmployeesLoading(true);
    setEmployeesError(false);
    try {
      const { data, error } = await supabase.rpc("get_employees_for_booking", { p_business_id: business.id });

      if (error) throw error;
      const employeeList = await Promise.all((data || []).map(async employee => {
        const group = employee.group_id ? await supabase.rpc("get_group_working_hours", { p_group_id: employee.group_id }) : null;
        if (group?.error) throw group.error;
        return { ...employee, working_hours: workingHours(employee.working_hours), group_hours: workingHours(group?.data) };
      }));
      setEmployees(employeeList);
      
      // Auto-select if there's only one employee
      if (employeeList.length === 1) {
        setSelectedEmployee(employeeList[0].id);
      }
    } catch (error: any) {
      setEmployeesError(true);
      console.error("Error loading employees:", error);
      toast.error("Radno vrijeme zaposlenika nije moguće učitati.");
    } finally {
      setEmployeesLoading(false);
    }
  };

  const loadBookedSlots = async () => {
    if (!selectedDate) return;
    
    // If there are employees, require one to be selected before loading slots
    if (employees.length > 0 && !selectedEmployee) return;

    setAvailabilityLoading(true);
    setAvailabilityError(false);

    try {
      // Use secure function that only returns availability data (not full booking details)
      const { data, error } = await supabase.rpc("get_booking_availability", {
        p_business_id: business.id,
        p_start_date: format(selectedDate, "yyyy-MM-dd"),
        p_end_date: format(selectedDate, "yyyy-MM-dd"),
      });

      if (error) throw error;
      setBusyAppointments(data ?? []);

    } catch (error: any) {
      setAvailabilityError(true);
      toast.error("Greška prilikom učitavanja zauzetih termina");
    } finally {
      setAvailabilityLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Require employee selection if there are multiple employees
    if (employees.length > 1 && !selectedEmployee) {
      toast.error("Molimo odaberite zaposlenika");
      return;
    }
    
    if (!selectedService || !selectedDate || !selectedTime) {
      toast.error("Molimo ispunite sva obavezna polja");
      return;
    }

    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Niste prijavljeni");

      const serviceToBook = services.find(s => s.id === selectedService);
      if (!serviceToBook) throw new Error("Odabrana usluga više nije dostupna.");
      const { data: freshBusy, error: availabilityCheckError } = await supabase.rpc("get_booking_availability", {
        p_business_id: business.id, p_start_date: format(selectedDate, "yyyy-MM-dd"), p_end_date: format(selectedDate, "yyyy-MM-dd"),
      });
      if (availabilityCheckError) throw new Error("Slobodan termin nije moguće provjeriti.");
      const freshSlots = availableAppointments({ date: format(selectedDate, "yyyy-MM-dd"), duration: serviceToBook.duration_minutes,
        businessHours: workingHours(business.working_hours), employees: employees.filter(e => e.id === selectedEmployee), bookings: freshBusy ?? [],
        from: selectedTime, to: selectedTime, nowDate: formatInTimeZone(new Date(), "Europe/Zagreb", "yyyy-MM-dd"), nowTime: formatInTimeZone(new Date(), "Europe/Zagreb", "HH:mm") });
      if (!freshSlots.some(s => s.time === selectedTime)) { setBusyAppointments(freshBusy ?? []); setSelectedTime(""); throw new Error("Termin više nije slobodan. Odaberite drugi termin."); }

      // Get client profile
      const { data: clientProfile } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", user.id)
        .single();

      const clientName = clientProfile?.full_name || user.email || "Korisnik";

      const { data: newBooking, error } = await supabase.from("bookings").insert([
        {
          business_id: business.id,
          service_id: selectedService,
          employee_id: selectedEmployee && selectedEmployee !== "any" ? selectedEmployee : null,
          client_id: user.id,
          booking_date: format(selectedDate, "yyyy-MM-dd"),
          booking_time: selectedTime,
          notes: notes,
          status: "pending",
        },
      ]).select().single();

      if (error) throw error;

      const service = services.find(s => s.id === selectedService);

      // Send confirmation email to client
      try {
        await supabase.functions.invoke("send-booking-email", {
          body: {
            type: "confirmation",
            bookingId: newBooking.id,
            clientEmail: user.email,
            clientName: clientName,
            businessName: business.name,
            serviceName: service?.name || "",
            bookingDate: format(selectedDate, "dd.MM.yyyy"),
            bookingTime: selectedTime,
          },
        });
      } catch (emailError) {
        console.error("Email sending failed:", emailError);
      }

      // Create in-app notification for provider about new booking
      try {
        const { data: businessData } = await supabase
          .from("businesses")
          .select("owner_id")
          .eq("id", business.id)
          .single();

        if (businessData) {
          await supabase.from("notifications").insert({
            user_id: businessData.owner_id,
            title: "Nova rezervacija",
            message: `${clientName} je rezervirao/la ${service?.name || "uslugu"} za ${format(selectedDate, "d. MMMM yyyy", { locale: hr })} u ${selectedTime}`,
            type: "new_booking",
            related_booking_id: newBooking.id,
          });
        }
      } catch (notifError) {
        console.error("Failed to create notification:", notifError);
      }

      // Create in-app notification for client
      try {
        await supabase.from("notifications").insert({
          user_id: user.id,
          title: "Rezervacija kreirana",
          message: `Vaša rezervacija za ${service?.name} kod ${business.name} dana ${format(selectedDate, "d. MMMM yyyy", { locale: hr })} u ${selectedTime} je uspješno kreirana i čeka potvrdu.`,
          type: "confirmation",
          related_booking_id: newBooking.id,
        });
      } catch (notifError) {
        console.error("Failed to create client notification:", notifError);
      }

      toast.success("Rezervacija je uspješno kreirana!");
      onOpenChange(false);
      resetForm();
    } catch (error: any) {
      toast.error(error.message || "Greška prilikom kreiranja rezervacije");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setSelectedService("");
    setSelectedEmployee("");
    setSelectedDate(undefined);
    setSelectedTime("");
    setNotes("");
  };

  const selectedServiceData = services.find((s) => s.id === selectedService);

  const availableSlots = selectedDate && selectedServiceData ? availableAppointments({
    date: format(selectedDate, "yyyy-MM-dd"), duration: selectedServiceData.duration_minutes,
    businessHours: workingHours(business.working_hours), employees: employees.filter(e => e.id === selectedEmployee), bookings: busyAppointments,
    from: "00:00", to: "23:59", nowDate: formatInTimeZone(new Date(), "Europe/Zagreb", "yyyy-MM-dd"), nowTime: formatInTimeZone(new Date(), "Europe/Zagreb", "HH:mm"),
  }).map(s => s.time) : [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Rezerviraj termin - {business.name}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label>Odaberite uslugu *</Label>
            <Select value={selectedService} onValueChange={setSelectedService}>
              <SelectTrigger>
                <SelectValue placeholder="Odaberite uslugu" />
              </SelectTrigger>
              <SelectContent>
                {services.map((service) => (
                  <SelectItem key={service.id} value={service.id}>
                    <div className="flex justify-between items-center w-full">
                      <span>{service.name}</span>
                      <span className="text-sm text-muted-foreground ml-4">
                        {service.duration_minutes}min - €{(service.sale_price ?? service.price).toFixed(2)}{service.sale_price != null ? " (akcija)" : ""}
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedServiceData?.description && (
              <p className="text-sm text-muted-foreground">{selectedServiceData.description}</p>
            )}
            {selectedServiceData && (
              <div className="rounded-lg border p-3"><ServicePrices {...selectedServiceData} /></div>
            )}
          </div>

          {employees.length > 0 && (
            <div className="space-y-2">
              <Label>Odaberite zaposlenika {employees.length > 1 ? "*" : ""}</Label>
              <Select value={selectedEmployee} onValueChange={setSelectedEmployee}>
                <SelectTrigger>
                  <SelectValue placeholder="Odaberite zaposlenika" />
                </SelectTrigger>
                <SelectContent>
                  {employees.map((employee) => (
                    <SelectItem key={employee.id} value={employee.id}>
                      <div className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: employee.color }}
                        />
                        {employee.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label>Odaberite datum *</Label>
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate}
              disabled={(date) => {
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                return date < today;
              }}
              className={cn("rounded-md border pointer-events-auto")}
              locale={hr}
            />
          </div>

          {selectedDate && selectedService && (
            <div className="space-y-2">
              <Label>Odaberite vrijeme *</Label>
              {availableSlots.length === 0 && selectedDate && business.working_hours && (() => {
                const dayNames = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
                const dayName = dayNames[selectedDate.getDay()];
                const workingHoursForDay = business.working_hours[dayName];
                return workingHoursForDay === "closed";
              })() ? (
                <p className="text-sm text-muted-foreground py-2">
                  Tvrtka je zatvorena na odabrani dan.
                </p>
              ) : (
                <Select value={selectedTime} onValueChange={setSelectedTime}>
                  <SelectTrigger>
                    <SelectValue placeholder="Odaberite vrijeme" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableSlots.length > 0 ? (
                      availableSlots.map((time) => (
                        <SelectItem key={time} value={time}>
                          {time}
                        </SelectItem>
                      ))
                    ) : (
                      <SelectItem value="no-slots" disabled>
                        Nema slobodnih termina
                      </SelectItem>
                    )}
                  </SelectContent>
                </Select>
              )}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="notes">Napomena (opcionalno)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Dodatne informacije ili posebni zahtjevi..."
              rows={3}
            />
          </div>

          <Button type="submit" className="w-full" disabled={loading || employeesLoading || employeesError || availabilityLoading || availabilityError || !availableSlots.includes(selectedTime)}>
            {loading ? "Spremanje..." : "Potvrdi rezervaciju"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default BookingDialog;

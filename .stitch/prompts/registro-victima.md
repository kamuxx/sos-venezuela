# Prompt: Registro de Víctima — SOSVenezuela

**Overall purpose**: Full victim registration page for SOSVenezuela, a crisis-response platform for the Venezuelan emergency. The tone is "empathy + urgency" — clean, trustworthy, and actionable. Mobile-first, responsive layout.

**DESIGN SYSTEM (REQUIRED — use Tailwind CSS v4 with custom theme tokens):**

- **Primary-Blue**: `#0033A0` (`bg-primaryBlue`) — headers, primary buttons, navigation
- **Primary-Yellow**: `#FFCC00` (`bg-primaryYellow`, `text-primaryYellow`) — accents, CTA highlights, hover states
- **Primary-Red**: `#E00000` (`text-primaryRed`) — critical icons, alerts
- **Neutral-Light**: `#F8F9FA` (`bg-neutralLight`) — page background, card backgrounds
- **Neutral-Dark**: `#212529` (`text-neutralDark`) — body text, headings
- **Success-Green**: `#28A745` (`text-successGreen`) — success confirmations
- **Info-Cyan**: `#17A2B8` (`text-infoCyan`) — helper text, info badges

**Typography**:
- Headings: `Inter`, weight 700, size 2rem (32px)
- Subheadings: `Inter`, weight 600, size 1.5rem (24px)
- Body: `Source Sans Pro`, weight 400, size 1rem (16px)
- Small/caption: `Source Sans Pro`, weight 400, size 0.875rem (14px)

**Spacing scale**: xs (4px), sm (8px), md (16px), lg (24px), xl (32px)

**Shapes**: Generously rounded corners on cards (12px), pill-shaped buttons, soft shadows on elevated elements.

**Animations**: Subtle hover scale (1.02) on cards, pulse animation on primary submit button, smooth fade-in for success message modal.

---

**PAGE STRUCTURE — DESKTOP 1440px (two-column layout):**

1. **HEADER** (reuse existing): Full-width primaryBlue bar. Logo left, navigation links right (Inicio, Registrar Víctima, Centros de Ayuda, Mapa, Acerca de, Contacto). Active state on "Registrar Víctima".

2. **PAGE TITLE**: Full-width banner section below header. Large heading "Registrar Víctima" in neutralDark, subtitle in neutralDark/60: "Completa los datos de la víctima para que podamos coordinar la ayuda. Todos los campos marcados con * son obligatorios."

3. **MAIN CONTENT — TWO COLUMNS:**

   **LEFT COLUMN (~55%) — Registration Form:**
   Clean white card with soft shadow, generous padding (xl: 32px).
   
   Form fields (each with label above, clear spacing):
   
   a. **Nombre completo *** — Text input, full width, placeholder "Nombre y apellido de la víctima"
   b. **Edad *** — Number input, full width, placeholder "Edad en años"
   c. **Condición *** — Select dropdown, full width. Options: Seleccione... / Herido(a) / Enfermo(a) / Desaparecido(a) / Refugiado(a) / Otro
   d. **Fotografía (opcional)** — Upload area: dashed border box with camera icon, text "Toca o haz clic para subir una foto", supports JPG/PNG. Below the upload area, a compact preview slot.
   e. **Ubicación *** — Text input with autocomplete icon on the right, placeholder "Ciudad, estado o dirección". Below the input: a small rectangular map preview widget (grey placeholder with a pin icon, labeled "Vista previa del mapa") showing approximately 200x120px.
   f. **Observaciones** — Textarea, full width, 4 rows, placeholder "Estado de salud, medicamentos que necesita, información adicional..."
   
   **Submit button**: Full-width, large, primaryBlue background, white text, weight 600, pill-shaped. Label: "Enviar registro". Pulse animation on hover/load to convey urgency.
   
   **Success state** (after submit): A centered success confirmation card appears with a green checkmark icon, heading "Registro enviado con éxito", subtitle "Hemos recibido los datos. El equipo de SOSVenezuela coordinará la ayuda lo antes posible." and a secondary ghost button "Registrar otra víctima".

   **RIGHT COLUMN (~45%) — Recent Registrations:**
   White card with soft shadow, same height as the form card.
   
   **Header row**: Icon (list/clipboard) + subheading "Últimos registros" + small badge "Total: 45" in infoCyan.
   
   **Search/filter bar**: Compact input with search icon, placeholder "Buscar por nombre...", full width.
   
   **Results list**: 5 compact entry cards stacked vertically. Each card shows:
   - Left: Avatar placeholder circle (neutralLight background, initials in neutralDark)
   - Middle two lines: Name (bold, neutralDark) + Age and Condition (small, neutralDark/70)
   - Right: Location line + "hoy" / "ayer" timestamp (small, neutralDark/50)
   - Subtle divider between cards
   
   **Pagination**: Centered row below list. Chevron-left « , page numbers 1 2 3 ... 9 , chevron-right ». Active page highlighted in primaryBlue with white text, inactive in neutralLight with neutralDark text. Hover state on page numbers.
   
   **Empty state** (no results): Centered neutral illustration, text "No se encontraron registros" in neutralDark/50.

4. **FOOTER** (reuse existing): Full-width neutralDark background. Links in primaryYellow, copyright in neutralLight/70.

---

**MOBILE (375px) — stacked single column:**
- Everything below the page title stacks vertically at full width
- Form column first (full width)
- Recent registrations column below (full width)
- Pagination adapts to compact layout (chevrons + 3 page numbers max)
- Upload area reduces height
- Map preview becomes full-width

---

**COMPONENTES REUTILIZABLES que debe generar como símbolos:**
- **FormField**: labeled input wrapper with label, input/select/textarea, error state
- **PhotoUpload**: drag-and-drop upload area with preview
- **LocationPicker**: text input + mini map preview widget
- **RecentRegistrationCard**: compact card for the results list
- **Pagination**: reusable page navigation with active state
- **SuccessConfirmation**: success state card with icon and text

// emailTemplates.js
// Place at: C:\vegam\vegam\backend\utils\emailTemplates.js
// All Vegam email HTML templates — booking confirm, OTP, ride complete, captain approval

const emailTemplates = {

  // ─── 1. BOOKING CONFIRMATION ───────────────────────────────────────────────
  bookingConfirm: ({ userName, rideId, serviceType, pickup, drop, fare, captainName, captainPhone, vehicleNumber, otp }) => ({
    subject: `Vegam Booking Confirmed — ${rideId}`,
    html: `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background:#F5F5F5;font-family:sans-serif;">
  <div style="max-width:560px;margin:0 auto;padding:20px;">

    <!-- Header -->
    <div style="background:#1A1A1A;border-radius:16px 16px 0 0;padding:24px;text-align:center;">
      <div style="font-size:28px;margin-bottom:8px;">🏍️</div>
      <div style="color:#FF6B00;font-size:22px;font-weight:700;letter-spacing:1px;">VEGAM</div>
      <div style="color:#9CA3AF;font-size:13px;margin-top:4px;">Your ride is confirmed!</div>
    </div>

    <!-- Body -->
    <div style="background:#fff;padding:28px;border-left:1px solid #E5E7EB;border-right:1px solid #E5E7EB;">
      <p style="color:#374151;font-size:15px;margin:0 0 20px;">Hi <strong>${userName}</strong>,</p>
      <p style="color:#374151;font-size:15px;margin:0 0 24px;">Mee booking confirm ayyindi. Captain details below:</p>

      <!-- Ride ID Badge -->
      <div style="background:#FFF7ED;border:1px solid #FED7AA;border-radius:10px;padding:14px;text-align:center;margin-bottom:24px;">
        <div style="color:#9CA3AF;font-size:12px;text-transform:uppercase;letter-spacing:1px;">Ride ID</div>
        <div style="color:#FF6B00;font-size:22px;font-weight:700;letter-spacing:2px;margin-top:4px;">${rideId}</div>
      </div>

      <!-- Route -->
      <table style="width:100%;margin-bottom:20px;">
        <tr>
          <td style="width:14px;">
            <div style="width:12px;height:12px;background:#22C55E;border-radius:50%;"></div>
          </td>
          <td style="padding-left:10px;">
            <div style="font-size:11px;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.5px;">Pickup</div>
            <div style="font-size:14px;font-weight:600;color:#111827;margin-top:2px;">${pickup}</div>
          </td>
        </tr>
        <tr><td colspan="2" style="padding:4px 0 4px 6px;"><div style="width:2px;height:20px;background:#E5E7EB;margin-left:4px;"></div></td></tr>
        <tr>
          <td style="width:14px;">
            <div style="width:12px;height:12px;background:#FF6B00;border-radius:50%;"></div>
          </td>
          <td style="padding-left:10px;">
            <div style="font-size:11px;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.5px;">Drop</div>
            <div style="font-size:14px;font-weight:600;color:#111827;margin-top:2px;">${drop}</div>
          </td>
        </tr>
      </table>

      <!-- Captain Details -->
      <div style="background:#F9FAFB;border-radius:12px;padding:16px;margin-bottom:20px;">
        <div style="font-size:13px;font-weight:600;color:#6B7280;margin-bottom:12px;text-transform:uppercase;letter-spacing:0.5px;">Captain Details</div>
        <table style="width:100%;">
          <tr>
            <td style="color:#6B7280;font-size:13px;padding:4px 0;">Captain</td>
            <td style="color:#111827;font-size:13px;font-weight:600;text-align:right;">${captainName || 'Assigning...'}</td>
          </tr>
          <tr>
            <td style="color:#6B7280;font-size:13px;padding:4px 0;">Phone</td>
            <td style="color:#111827;font-size:13px;font-weight:600;text-align:right;">${captainPhone || '—'}</td>
          </tr>
          <tr>
            <td style="color:#6B7280;font-size:13px;padding:4px 0;">Vehicle</td>
            <td style="color:#111827;font-size:13px;font-weight:600;text-align:right;">${vehicleNumber || '—'}</td>
          </tr>
          <tr>
            <td style="color:#6B7280;font-size:13px;padding:4px 0;">Service</td>
            <td style="color:#111827;font-size:13px;font-weight:600;text-align:right;">${serviceType}</td>
          </tr>
        </table>
      </div>

      <!-- OTP Box -->
      ${otp ? `
      <div style="background:#1A1A1A;border-radius:12px;padding:16px;text-align:center;margin-bottom:20px;">
        <div style="color:#9CA3AF;font-size:13px;margin-bottom:8px;">Ride Start OTP — Captain ki ivvandi</div>
        <div style="color:#FF6B00;font-size:32px;font-weight:700;letter-spacing:6px;">${otp}</div>
        <div style="color:#6B7280;font-size:11px;margin-top:8px;">Ee OTP evarikee share cheyyaddu</div>
      </div>
      ` : ''}

      <!-- Fare -->
      <div style="border-top:1px solid #F3F4F6;padding-top:16px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div style="color:#374151;font-size:15px;font-weight:600;">Estimated Fare</div>
          <div style="color:#FF6B00;font-size:22px;font-weight:700;">₹${fare}</div>
        </div>
      </div>
    </div>

    <!-- Footer -->
    <div style="background:#F9FAFB;border-radius:0 0 16px 16px;padding:20px;text-align:center;border:1px solid #E5E7EB;border-top:none;">
      <p style="color:#9CA3AF;font-size:12px;margin:0 0 8px;">Problems unte support ki contact cheyyandi</p>
      <a href="mailto:support@vegam.app" style="color:#FF6B00;font-size:13px;font-weight:600;text-decoration:none;">support@vegam.app</a>
      <p style="color:#D1D5DB;font-size:11px;margin:12px 0 0;">© 2026 Vegam · Tatito Projects · Nellore</p>
    </div>

  </div>
</body>
</html>`
  }),

  // ─── 2. OTP LOGIN EMAIL ────────────────────────────────────────────────────
  otpLogin: ({ name, otp, purpose = 'login' }) => ({
    subject: `${otp} — Vegam OTP`,
    html: `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#F5F5F5;font-family:sans-serif;">
  <div style="max-width:480px;margin:0 auto;padding:20px;">
    <div style="background:#1A1A1A;border-radius:16px 16px 0 0;padding:24px;text-align:center;">
      <div style="color:#FF6B00;font-size:22px;font-weight:700;">🏍️ VEGAM</div>
    </div>
    <div style="background:#fff;padding:32px;border:1px solid #E5E7EB;border-top:none;text-align:center;">
      <p style="color:#374151;font-size:15px;">Hi <strong>${name || 'User'}</strong>,</p>
      <p style="color:#6B7280;font-size:14px;margin-bottom:28px;">Vegam ${purpose} ki mee OTP:</p>
      <div style="background:#1A1A1A;border-radius:12px;padding:20px 32px;display:inline-block;margin-bottom:24px;">
        <div style="color:#FF6B00;font-size:36px;font-weight:700;letter-spacing:8px;">${otp}</div>
      </div>
      <p style="color:#9CA3AF;font-size:13px;">Ee OTP 5 minutes valid. Evarikee share cheyyaddu.</p>
    </div>
    <div style="background:#F9FAFB;border-radius:0 0 16px 16px;padding:16px;text-align:center;border:1px solid #E5E7EB;border-top:none;">
      <p style="color:#D1D5DB;font-size:11px;margin:0;">© 2026 Vegam · Tatito Projects</p>
    </div>
  </div>
</body>
</html>`
  }),

  // ─── 3. RIDE COMPLETE EMAIL ────────────────────────────────────────────────
  rideComplete: ({ userName, rideId, serviceType, pickup, drop, fare, distance, duration, paymentMethod, captainName }) => ({
    subject: `Ride Complete — ${rideId} · ₹${fare} paid`,
    html: `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#F5F5F5;font-family:sans-serif;">
  <div style="max-width:560px;margin:0 auto;padding:20px;">
    <div style="background:#1A1A1A;border-radius:16px 16px 0 0;padding:24px;text-align:center;">
      <div style="font-size:32px;margin-bottom:8px;">✅</div>
      <div style="color:#FF6B00;font-size:22px;font-weight:700;">VEGAM</div>
      <div style="color:#22C55E;font-size:14px;margin-top:6px;font-weight:600;">Ride Successfully Completed!</div>
    </div>
    <div style="background:#fff;padding:28px;border:1px solid #E5E7EB;border-top:none;">
      <p style="color:#374151;font-size:15px;">Hi <strong>${userName}</strong>, mee ride complete ayyindi!</p>

      <div style="background:#F0FDF4;border:1px solid #BBF7D0;border-radius:10px;padding:14px;text-align:center;margin-bottom:20px;">
        <div style="color:#15803D;font-size:24px;font-weight:700;">₹${fare}</div>
        <div style="color:#6B7280;font-size:12px;margin-top:4px;">${paymentMethod === 'cash' ? 'Cash paid to captain' : paymentMethod === 'wallet' ? 'Deducted from Vegam wallet' : 'Online payment successful'}</div>
      </div>

      <table style="width:100%;border-collapse:collapse;">
        ${[
          ['Ride ID', rideId],
          ['Service', serviceType],
          ['From', pickup],
          ['To', drop],
          ['Distance', `${distance} km`],
          ['Duration', `${duration} mins`],
          ['Captain', captainName || '—'],
        ].map(([label, val]) => `
        <tr style="border-bottom:1px solid #F3F4F6;">
          <td style="padding:8px 0;color:#9CA3AF;font-size:13px;">${label}</td>
          <td style="padding:8px 0;color:#111827;font-size:13px;font-weight:600;text-align:right;">${val}</td>
        </tr>`).join('')}
      </table>

      <div style="margin-top:20px;text-align:center;">
        <a href="https://vegam.app/ride/${rideId}/review" style="display:inline-block;background:#FF6B00;color:#fff;padding:12px 28px;border-radius:10px;font-weight:700;text-decoration:none;font-size:14px;">
          ⭐ Rate Your Ride
        </a>
      </div>
    </div>
    <div style="background:#F9FAFB;border-radius:0 0 16px 16px;padding:16px;text-align:center;border:1px solid #E5E7EB;border-top:none;">
      <p style="color:#9CA3AF;font-size:12px;margin:0 0 4px;">Support: <a href="mailto:support@vegam.app" style="color:#FF6B00;text-decoration:none;">support@vegam.app</a></p>
      <p style="color:#D1D5DB;font-size:11px;margin:0;">© 2026 Vegam · Tatito Projects · Nellore</p>
    </div>
  </div>
</body>
</html>`
  }),

  // ─── 4. CAPTAIN APPROVAL EMAIL ─────────────────────────────────────────────
  captainApproved: ({ captainName, phone }) => ({
    subject: `🎉 Vegam Captain — Mee account approved!`,
    html: `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#F5F5F5;font-family:sans-serif;">
  <div style="max-width:520px;margin:0 auto;padding:20px;">
    <div style="background:#1A1A1A;border-radius:16px 16px 0 0;padding:28px;text-align:center;">
      <div style="font-size:48px;margin-bottom:12px;">🎉</div>
      <div style="color:#FF6B00;font-size:22px;font-weight:700;">VEGAM CAPTAIN</div>
      <div style="color:#22C55E;font-size:15px;font-weight:600;margin-top:6px;">Account Approved!</div>
    </div>
    <div style="background:#fff;padding:28px;border:1px solid #E5E7EB;border-top:none;">
      <p style="color:#374151;font-size:15px;">Hi <strong>${captainName}</strong>,</p>
      <p style="color:#6B7280;font-size:14px;line-height:1.7;">
        Mee Vegam Captain account verify ayyindi! Ippudu rides accept cheyyadam start cheyyochu.
      </p>

      <div style="background:#FFF7ED;border-radius:12px;padding:20px;margin:20px 0;">
        <div style="font-size:14px;font-weight:700;color:#111827;margin-bottom:14px;">🚀 Start cheyyataniki:</div>
        ${[
          'Vegam Captain app download cheyyandi',
          `Phone number ${phone} tho login cheyyandi`,
          'Online toggle ON cheyyandi',
          'Ride requests accept cheyyandi — earnings start!',
        ].map((step, i) => `
        <div style="display:flex;align-items:flex-start;gap:10px;margin-bottom:10px;">
          <div style="background:#FF6B00;color:#fff;width:22px;height:22px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;flex-shrink:0;">${i+1}</div>
          <div style="color:#374151;font-size:14px;">${step}</div>
        </div>`).join('')}
      </div>

      <div style="background:#F0FDF4;border-radius:10px;padding:14px;text-align:center;">
        <div style="color:#15803D;font-size:13px;font-weight:600;">💰 Earnings daily 10 AM ki bank account ki transfer avutayi</div>
      </div>
    </div>
    <div style="background:#F9FAFB;border-radius:0 0 16px 16px;padding:16px;text-align:center;border:1px solid #E5E7EB;border-top:none;">
      <p style="color:#9CA3AF;font-size:12px;margin:0 0 4px;">Help: <a href="mailto:captains@vegam.app" style="color:#FF6B00;text-decoration:none;">captains@vegam.app</a></p>
      <p style="color:#D1D5DB;font-size:11px;margin:0;">© 2026 Vegam · Tatito Projects · Nellore</p>
    </div>
  </div>
</body>
</html>`
  }),

  // ─── 5. CAPTAIN REJECTED EMAIL ─────────────────────────────────────────────
  captainRejected: ({ captainName, reason }) => ({
    subject: `Vegam Captain Application — Update required`,
    html: `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#F5F5F5;font-family:sans-serif;">
  <div style="max-width:520px;margin:0 auto;padding:20px;">
    <div style="background:#1A1A1A;border-radius:16px 16px 0 0;padding:24px;text-align:center;">
      <div style="color:#FF6B00;font-size:22px;font-weight:700;">🏍️ VEGAM</div>
    </div>
    <div style="background:#fff;padding:28px;border:1px solid #E5E7EB;border-top:none;">
      <p style="color:#374151;font-size:15px;">Hi <strong>${captainName}</strong>,</p>
      <p style="color:#6B7280;font-size:14px;line-height:1.7;">
        Mee Vegam Captain application lo kొంత update required.
      </p>
      ${reason ? `
      <div style="background:#FEF2F2;border:1px solid #FECACA;border-radius:10px;padding:16px;margin:16px 0;">
        <div style="font-size:13px;font-weight:600;color:#DC2626;margin-bottom:6px;">Reason:</div>
        <div style="color:#374151;font-size:14px;">${reason}</div>
      </div>` : ''}
      <p style="color:#6B7280;font-size:14px;">Documents correct ga re-upload chesi reapply cheyyandi. Meeru eligible aithe definitely approve chestamu.</p>
      <div style="text-align:center;margin-top:20px;">
        <a href="https://vegam.app/captain/register" style="display:inline-block;background:#FF6B00;color:#fff;padding:12px 28px;border-radius:10px;font-weight:700;text-decoration:none;font-size:14px;">
          Re-apply cheyyandi
        </a>
      </div>
    </div>
    <div style="background:#F9FAFB;border-radius:0 0 16px 16px;padding:16px;text-align:center;border:1px solid #E5E7EB;border-top:none;">
      <p style="color:#9CA3AF;font-size:12px;margin:0 0 4px;">Help: <a href="mailto:captains@vegam.app" style="color:#FF6B00;text-decoration:none;">captains@vegam.app</a></p>
      <p style="color:#D1D5DB;font-size:11px;margin:0;">© 2026 Vegam · Tatito Projects · Nellore</p>
    </div>
  </div>
</body>
</html>`
  }),

  // ─── 6. SUPPORT TICKET CONFIRM ─────────────────────────────────────────────
  supportTicketConfirm: ({ userName, ticketId, issue }) => ({
    subject: `Support Ticket Created — ${ticketId}`,
    html: `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#F5F5F5;font-family:sans-serif;">
  <div style="max-width:520px;margin:0 auto;padding:20px;">
    <div style="background:#1A1A1A;border-radius:16px 16px 0 0;padding:24px;text-align:center;">
      <div style="color:#FF6B00;font-size:22px;font-weight:700;">🏍️ VEGAM SUPPORT</div>
    </div>
    <div style="background:#fff;padding:28px;border:1px solid #E5E7EB;border-top:none;">
      <p style="color:#374151;font-size:15px;">Hi <strong>${userName}</strong>,</p>
      <p style="color:#6B7280;font-size:14px;">Mee support ticket receive ayyindi. Team 24 hours lo respond chestaru.</p>
      <div style="background:#FFF7ED;border-radius:10px;padding:16px;text-align:center;margin:20px 0;">
        <div style="color:#9CA3AF;font-size:12px;text-transform:uppercase;letter-spacing:1px;">Ticket ID</div>
        <div style="color:#FF6B00;font-size:20px;font-weight:700;letter-spacing:2px;margin-top:4px;">${ticketId}</div>
      </div>
      <div style="background:#F9FAFB;border-radius:10px;padding:14px;">
        <div style="color:#9CA3AF;font-size:12px;margin-bottom:6px;">Issue:</div>
        <div style="color:#374151;font-size:14px;">${issue}</div>
      </div>
    </div>
    <div style="background:#F9FAFB;border-radius:0 0 16px 16px;padding:16px;text-align:center;border:1px solid #E5E7EB;border-top:none;">
      <p style="color:#D1D5DB;font-size:11px;margin:0;">© 2026 Vegam · Tatito Projects · Nellore</p>
    </div>
  </div>
</body>
</html>`
  }),

};

module.exports = emailTemplates;

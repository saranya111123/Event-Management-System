
        let currentUser = checkAuth('super-admin');

        if (currentUser) {
            loadGlobalData();
        }

        async function loadGlobalData() {
            try {
                const stats = await api.getGlobalStats();
                const events = await api.getGlobalEvents();
                const container = document.getElementById('admin-events-container');

                // Update Stats
                document.getElementById('stat-total-events').textContent = stats.total_events || 0;
                document.getElementById('stat-total-global').textContent = stats.total_registrations || 0;
                const pending = (stats.total_registrations || 0) - (stats.total_certificates || 0);
                document.getElementById('stat-pending-certs').textContent = pending;

                if (events.length === 0) {
                    container.innerHTML = '<div class="card" style="grid-column: 1/-1; padding: 100px; text-align: center; background: white;">No active events found in the system.</div>';
                    return;
                }

                container.innerHTML = events.map(e => `
                    <div class="card" style="padding: 2.5rem; background: white; border-top: 4px solid #0f172a; position: relative;">
                        <h3 style="color: #1e293b; font-size: 1.4rem; font-weight: 800; margin-bottom: 2rem;">${e.name}</h3>
                        
                        ${e.brochure_path ? `
                            <div style="margin-bottom: 2rem; border-radius: 0.75rem; overflow: hidden; border: 1px solid #e2e8f0; cursor: pointer;" onclick="viewBrochure('${e.brochure_path}')">
                                <img src="/uploads/${e.brochure_path}" style="width: 100%; height: 180px; object-fit: cover;">
                            </div>
                        ` : ''}

                        <div style="display: grid; gap: 0.8rem; margin-bottom: 2.5rem;">
                            <div style="display: flex; align-items: center; gap: 0.75rem; color: #334155; font-size: 0.9rem;">
                                <i class="fas fa-map-marker-alt" style="color: #2563eb; width: 16px;"></i> ${e.venue}
                            </div>
                            <div style="display: flex; align-items: center; gap: 0.75rem; color: #334155; font-size: 0.9rem;">
                                <i class="fas fa-clock" style="color: #2563eb; width: 16px;"></i> ${new Date(e.date_time).toLocaleString()}
                            </div>
                        </div>

                        <div class="global-stats" style="background: #f8fafc; padding: 1.5rem; border-radius: 0.75rem;">
                            <div style="display: flex; gap: 2rem; margin-bottom: 1.5rem;">
                                <div>
                                    <span style="font-size: 1.25rem; font-weight: 800; color: #1e293b; display: block;">${e.global_count}</span>
                                    <span style="font-size: 0.75rem; color: #64748b; font-weight: 600;">TOTAL ENROLLED</span>
                                </div>
                                <div style="border-left: 1px solid #e2e8f0; padding-left: 2rem;">
                                    <span style="font-size: 1.25rem; font-weight: 800; color: #16a34a; display: block;">${e.global_cert_count}</span>
                                    <span style="font-size: 0.75rem; color: #64748b; font-weight: 600;">CERTIFIED</span>
                                </div>
                            </div>
                            <button class="btn btn-premium" style="width: 100%; border-radius: 0.5rem; background: #0f172a;" onclick="viewGlobalParticipants(${e.id}, \`${e.name.replace(/`/g, "\\`")}\`)">
                                <i class="fas fa-binoculars" style="margin-right: 0.5rem;"></i> View Global Attendee List
                            </button>
                        </div>
                    </div>
                `).join('');
            } catch (err) {
                console.error(err);
                showToast('Failed to load global data.', 'error');
            }
        }

        async function viewGlobalParticipants(eventId, eventName) {
            const participants = await api.getGlobalEventParticipants(eventId);
            const container = document.getElementById('participants-list-container');

            document.getElementById('participants-title').innerHTML = `
                <div style="display: flex; align-items: center; gap: 1rem;">
                    <div style="background: #0f172a; color: white; width: 44px; height: 44px; border-radius: 0.75rem; display: flex; align-items: center; justify-content: center;">
                        <i class="fas fa-globe"></i>
                    </div>
                    <div>
                        <span style="font-size: 1.5rem; display: block; font-weight: 800;">${eventName}</span>
                        <span style="font-size: 0.85rem; color: #64748b;">Global Institution Registry</span>
                    </div>
                </div>
            `;

            container.innerHTML = `
                <div style="max-height: 60vh; overflow-y: auto;">
                    <table style="width: 100%; border-collapse: collapse; margin-top: 1rem;">
                        <thead style="background: #f8fafc; position: sticky; top: 0;">
                            <tr>
                                <th style="text-align: left; padding: 1rem; font-size: 0.85rem; color: #64748b; border-bottom: 2px solid #e2e8f0;">Student</th>
                                <th style="text-align: left; padding: 1rem; font-size: 0.85rem; color: #64748b; border-bottom: 2px solid #e2e8f0;">Department</th>
                                <th style="text-align: left; padding: 1rem; font-size: 0.85rem; color: #64748b; border-bottom: 2px solid #e2e8f0;">Contact</th>
                                <th style="text-align: left; padding: 1rem; font-size: 0.85rem; color: #64748b; border-bottom: 2px solid #e2e8f0;">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${participants.map(p => `
                                <tr>
                                    <td style="padding: 1rem; border-bottom: 1px solid #f1f5f9;">
                                        <div style="font-weight: 700; color: #1e293b;">${p.student_name || p.username}</div>
                                        <div style="font-size: 0.75rem; color: #64748b;">${p.roll_no || 'No ID'}</div>
                                    </td>
                                    <td style="padding: 1rem; border-bottom: 1px solid #f1f5f9;">
                                        <span style="background: #eff6ff; color: #2563eb; padding: 0.25rem 0.6rem; border-radius: 0.4rem; font-size: 0.75rem; font-weight: 700;">${p.department}</span>
                                    </td>
                                    <td style="padding: 1rem; border-bottom: 1px solid #f1f5f9; font-size: 0.85rem;">
                                        <div><i class="fas fa-envelope" style="width: 14px;"></i> ${p.email_id || 'N/A'}</div>
                                        <div><i class="fas fa-phone" style="width: 14px;"></i> ${p.phone_no || 'N/A'}</div>
                                    </td>
                                    <td style="padding: 1rem; border-bottom: 1px solid #f1f5f9;">
                                        ${p.certificate_path ? '<span style="color: #16a34a; font-weight: 700;"><i class="fas fa-check-circle"></i> Certified</span>' : '<span style="color: #ca8a04; font-weight: 600;"><i class="fas fa-clock"></i> Pending</span>'}
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            `;
            document.getElementById('participants-modal').style.display = 'flex';
        }

        async function downloadGlobalReport() {
            try {
                showToast('Generating Institution Report...', 'info');
                const registrations = await api.getAllRegistrations();

                if (registrations.length === 0) return showToast('No system records found', 'warning');

                const headers = ['Event Name', 'Student Name', 'ID', 'Department', 'Email', 'Certificate Status', 'Registration Date'];
                const rows = registrations.map(r => [
                    r.event_name, r.student_name || r.username, r.roll_no || 'N/A',
                    r.department, r.email_id || 'N/A',
                    r.certificate_path ? 'CERTIFIED' : 'PENDING',
                    new Date(r.registered_at).toLocaleString()
                ]);

                const csvContent = [headers.join(','), ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))].join('\n');

                const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                const link = document.createElement('a');
                link.href = URL.createObjectURL(blob);
                link.setAttribute('download', `GLOBAL_Institution_Report_${new Date().toLocaleDateString()}.csv`);
                link.click();
                showToast('Global Report Exported Successfully!');
            } catch (err) {
                showToast('Report generation failed.', 'error');
            }
        }

        function closeParticipantsModal() {
            document.getElementById('participants-modal').style.display = 'none';
        }

        function viewBrochure(path) {
            document.getElementById('brochure-img').src = `/uploads/${path}`;
            document.getElementById('brochure-modal').style.display = 'flex';
        }

        function closeBrochureModal() {
            document.getElementById('brochure-modal').style.display = 'none';
        }

        function openBulkModal() {
            document.getElementById('bulk-modal').style.display = 'flex';
        }

        function closeBulkModal() {
            document.getElementById('bulk-modal').style.display = 'none';
        }

        async function executeBulkGeneration() {
            const prefix = document.getElementById('bulk-prefix').value;
            const startNum = document.getElementById('bulk-start').value;
            const endNum = document.getElementById('bulk-end').value;
            const department = document.getElementById('bulk-department').value;

            if (!prefix || !startNum || !endNum || !department) {
                return showToast('Please fill all fields', 'warning');
            }

            try {
                showToast('Generating accounts...', 'info');
                const response = await api.bulkRegister({ prefix, startNum, endNum, department });
                if (response.error) throw new Error(response.error);
                
                showToast('Accounts generated successfully!', 'success');
                closeBulkModal();
            } catch (err) {
                showToast(err.message, 'error');
            }
        }
        function openStaffModal() {
            document.getElementById('staff-modal').style.display = 'flex';
        }

        function closeStaffModal() {
            document.getElementById('staff-modal').style.display = 'none';
        }

        async function executeStaffGeneration() {
            const firstName = document.getElementById('staff-name').value;
            const departmentCode = document.getElementById('staff-dept-code').value;
            const department = document.getElementById('staff-department').value;

            if (!firstName || !departmentCode || !department) {
                return showToast('Please fill all fields', 'warning');
            }

            try {
                showToast('Generating staff account...', 'info');
                const response = await api.createStaff({ firstName, departmentCode, department });
                if (response.error) throw new Error(response.error);
                
                showToast(response.message, 'success');
                closeStaffModal();
                
                // Clear fields
                document.getElementById('staff-name').value = '';
                document.getElementById('staff-dept-code').value = '';
            } catch (err) {
                showToast(err.message, 'error');
            }
        }
        async function loadAnalytics() {
            const deptContainer = document.getElementById('deptChart-container');
            const eventContainer = document.getElementById('eventChart-container');

            try {
                const data = await api.getAnalytics();

                // Render Department Stats (Pure HTML/CSS)
                if (!data.departmentStats || data.departmentStats.length === 0) {
                    deptContainer.innerHTML = '<div style="display:flex; height:100%; align-items:center; justify-content:center; color:#94a3b8; font-weight:600;">No registrations yet</div>';
                } else {
                    const maxCount = Math.max(...data.departmentStats.map(d => d.count));
                    let html = '<div style="display: flex; flex-direction: column; gap: 1rem; width: 100%;">';
                    data.departmentStats.forEach(d => {
                        const percent = maxCount > 0 ? (d.count / maxCount) * 100 : 0;
                        const deptName = (d.department || 'Unknown').toUpperCase();
                        html += `
                            <div>
                                <div style="display: flex; justify-content: space-between; font-size: 0.85rem; font-weight: 600; color: #475569; margin-bottom: 0.3rem;">
                                    <span>${deptName}</span>
                                    <span>${d.count}</span>
                                </div>
                                <div style="width: 100%; background: #e2e8f0; border-radius: 999px; height: 12px; overflow: hidden;">
                                    <div style="width: ${percent}%; background: linear-gradient(90deg, #3b82f6, #2563eb); height: 100%; border-radius: 999px; transition: width 0.5s ease;"></div>
                                </div>
                            </div>
                        `;
                    });
                    html += '</div>';
                    deptContainer.innerHTML = html;
                }

                // Render Event Stats (Pure HTML/CSS)
                if (!data.eventStats || data.eventStats.length === 0) {
                    eventContainer.innerHTML = '<div style="display:flex; height:100%; align-items:center; justify-content:center; color:#94a3b8; font-weight:600;">No events yet</div>';
                } else {
                    const maxCount = Math.max(...data.eventStats.map(e => e.count));
                    let html = '<div style="display: flex; flex-direction: column; gap: 1rem; width: 100%;">';
                    data.eventStats.forEach(e => {
                        const percent = maxCount > 0 ? (e.count / maxCount) * 100 : 0;
                        const eventName = e.name || 'Unknown';
                        const displayTitle = eventName.length > 25 ? eventName.substring(0,25) + '...' : eventName;
                        html += `
                            <div>
                                <div style="display: flex; justify-content: space-between; font-size: 0.85rem; font-weight: 600; color: #475569; margin-bottom: 0.3rem;">
                                    <span>${displayTitle}</span>
                                    <span>${e.count}</span>
                                </div>
                                <div style="width: 100%; background: #fef3c7; border-radius: 999px; height: 12px; overflow: hidden;">
                                    <div style="width: ${percent}%; background: linear-gradient(90deg, #f59e0b, #d97706); height: 100%; border-radius: 999px; transition: width 0.5s ease;"></div>
                                </div>
                            </div>
                        `;
                    });
                    html += '</div>';
                    eventContainer.innerHTML = html;
                }

            } catch (err) {
                console.error("Error loading analytics overlay", err);
                deptContainer.innerHTML = '<div style="display:flex; flex-direction:column; gap:0.5rem; height:100%; align-items:center; justify-content:center; color:#ef4444; font-weight:600;"><i class="fas fa-wifi-slash" style="font-size:2rem; opacity:0.5;"></i><span>Analytics Offline</span></div>';
                eventContainer.innerHTML = '<div style="display:flex; flex-direction:column; gap:0.5rem; height:100%; align-items:center; justify-content:center; color:#ef4444; font-weight:600;"><i class="fas fa-wifi-slash" style="font-size:2rem; opacity:0.5;"></i><span>Analytics Offline</span></div>';
            }
        }

        // Initialize Everything
        if (currentUser) {
            loadGlobalStats();
            loadGlobalEvents();
            loadAnalytics();
        }
    
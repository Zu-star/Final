
$(function() {
    const STORAGE_KEY = 'cosmic_feedback';
    let entries = loadEntries();
    let sortState = { key: 'date', dir: 'desc' };

    const feedbackModalEl = document.getElementById('feedbackModal');
    const feedbackModal = new bootstrap.Modal(feedbackModalEl, { backdrop: 'static' });
    const confirmDelModal = new bootstrap.Modal(document.getElementById('confirmDeleteModal'));

    renderTable();

    $('#feedback-form').on('submit', function(e) {
        e.preventDefault();
        const name = $('#fb-name').val().trim();
        const email = $('#fb-email').val().trim();
        const comment = $('#fb-comment').val().trim();
        if (!name || !email || !comment) return;

        const entry = { id: Date.now().toString(), name, email, comment, date: new Date().toISOString() };
        entries.push(entry);
        saveEntries();
        renderTable(() => {
            const $row = $(`tr[data-id="${entry.id}"]`);
            $row.hide();
            $row.addClass('highlight');
            $row.appendTo('#feedback-tbody').slideDown(300);
        });
        this.reset();
    });

    $('#btn-clear').on('click', function() { $('#feedback-form')[0].reset(); });

    $('#btn-add-new').on('click', function() {
        $('#modal-form')[0].reset();
        $('#modal-id').val('');
        $('#feedbackModalLabel').text('Add Feedback');
        feedbackModal.show();
    });

    $('#modal-form').on('submit', function(e) {
        e.preventDefault();
        const id = $('#modal-id').val();
        const name = $('#modal-name').val().trim();
        const email = $('#modal-email').val().trim();
        const comment = $('#modal-comment').val().trim();
        if (!name || !email || !comment) return;

        if (id) {
            const idx = entries.findIndex(x => String(x.id) === String(id));
            if (idx > -1) {
                entries[idx].name = name;
                entries[idx].email = email;
                entries[idx].comment = comment;
                entries[idx].date = new Date().toISOString();
            }
        } else {
            entries.push({ id: Date.now().toString(), name, email, comment, date: new Date().toISOString() });
        }
        saveEntries();
        feedbackModal.hide();
        renderTable(() => {
            const highlightId = id || entries[entries.length-1].id;
            const $row = $(`tr[data-id="${highlightId}"]`);
            $row.addClass('highlight');
            setTimeout(()=> $row.removeClass('highlight'), 1200);
        });
    });

    $('#search-input').on('input', function() {
        const q = $(this).val().trim().toLowerCase();
        filterTable(q);
    });

    $('th.sortable').on('click', function() {
        const key = $(this).data('key');
        if (sortState.key === key) sortState.dir = sortState.dir === 'asc' ? 'desc' : 'asc';
        else { sortState.key = key; sortState.dir = 'asc'; }
        renderTable();
    });


    $('#feedback-tbody').on('click', '.btn-edit', function() {
        const id = $(this).closest('tr').data('id');
        const e = entries.find(x => String(x.id) === String(id));
        if (!e) return;
        $('#modal-id').val(e.id);
        $('#modal-name').val(e.name);
        $('#modal-email').val(e.email);
        $('#modal-comment').val(e.comment);
        $('#feedbackModalLabel').text('Edit Feedback');
        feedbackModal.show();
    });


    $('#feedback-tbody').on('click', '.btn-delete', function() {
        const id = $(this).closest('tr').data('id');
        if (!id) return;
        $('#confirm-delete-btn').data('id', String(id));
        confirmDelModal.show();
    });


    $('#confirm-delete-btn').on('click', function() {
        const id = $(this).data('id');
        if (!id) {
            console.warn('No id found on confirm button');
            return;
        }

        const $row = $(`tr[data-id="${id}"]`);

        console.log('Attempting delete for id:', id, 'row found:', $row.length);

        if ($row.length) {
            $row.fadeOut(300, function() {

                entries = entries.filter(x => String(x.id) !== String(id));
                saveEntries();
                renderTable();
                $('#confirm-delete-btn').removeData('id');
                confirmDelModal.hide();
            });
        } else {

            entries = entries.filter(x => String(x.id) !== String(id));
            saveEntries();
            renderTable();
            $('#confirm-delete-btn').removeData('id');
            confirmDelModal.hide();
        }
    });


    function loadEntries() {
        try { const raw = localStorage.getItem(STORAGE_KEY); return raw ? JSON.parse(raw) : []; }
        catch (err) { console.error('loadEntries', err); return []; }
    }
    function saveEntries() {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(entries)); }
        catch (err) { console.error('saveEntries', err); }
    }
    function renderTable(callback) {
        const sorted = [...entries].sort((a,b) => {
            const k = sortState.key;
            if (k === 'date') return sortState.dir === 'asc' ? new Date(a.date) - new Date(b.date) : new Date(b.date) - new Date(a.date);
            const A = (a[k]||'').toString().toLowerCase();
            const B = (b[k]||'').toString().toLowerCase();
            if (A < B) return sortState.dir === 'asc' ? -1 : 1;
            if (A > B) return sortState.dir === 'asc' ? 1 : -1;
            return 0;
        });

        const $tbody = $('#feedback-tbody');
        $tbody.empty();
        if (!sorted.length) {
            $tbody.append(`<tr><td colspan="5" class="text-center text-muted">No feedback yet. Add one!</td></tr>`);
        } else {
            sorted.forEach(e => {
                const dateStr = new Date(e.date).toLocaleString();
                const row = `
                    <tr id="row-${e.id}" data-id="${e.id}">
                        <td>${escapeHtml(e.name)}</td>
                        <td>${escapeHtml(e.email)}</td>
                        <td>${escapeHtml(e.comment)}</td>
                        <td>${escapeHtml(dateStr)}</td>
                        <td>
                            <button class="btn btn-sm btn-outline-light btn-edit">Edit</button>
                            <button class="btn btn-sm btn-danger btn-delete ms-1">Delete</button>
                        </td>
                    </tr>
                `;
                $tbody.append(row);
            });
        }

        updateSortIcons();
        const q = $('#search-input').val().trim().toLowerCase();
        if (q) filterTable(q);
        if (typeof callback === 'function') callback();
    }
    function filterTable(query) {
        $('#feedback-tbody tr').each(function() {
            const $tr = $(this);
            if (!$tr.attr('data-id')) return;
            const combined = [
                $tr.find('td').eq(0).text(),
                $tr.find('td').eq(1).text(),
                $tr.find('td').eq(2).text()
            ].join(' ').toLowerCase();
            combined.indexOf(query) !== -1 ? $tr.show() : $tr.hide();
        });
    }
    function updateSortIcons() {
        $('th.sortable').each(function() {
            const key = $(this).data('key');
            const icon = $(this).find('.sort-icon');
            icon.removeClass();
            icon.addClass('sort-icon bi');
            if (sortState.key === key) {
                if (sortState.dir === 'asc') icon.addClass('bi-sort-up-alt');
                else icon.addClass('bi-sort-down-alt');
            } else {
                icon.addClass('bi-sort-numeric-down');
                icon.css('opacity', '.3');
            }
        });
    }
    function escapeHtml(str) {
        if (!str) return '';
        return $('<div>').text(str).html();
    }
});

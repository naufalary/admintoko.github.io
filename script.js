// Default akun login
const adminUser = {
    username: "admin",
    password: "admin123"
};

// State Data
let barangData = []; // Data barang yang dimuat dari LocalStorage
let currentSortColumn = 'kode'; 
let isAscending = true; 


// ---------------- LOGIN/LOGOUT ----------------

function login() {
    const u = document.getElementById("username").value;
    const p = document.getElementById("password").value;

    if (u === adminUser.username && p === adminUser.password) {
        localStorage.setItem("logged", "admin");
        showCRUD();
    } else {
        alert("Username atau password salah!");
    }
}

function showCRUD() {
    document.getElementById("loginBox").classList.add("hidden");
    document.getElementById("crudBox").classList.remove("hidden");
    document.getElementById("userLogged").innerText = "Admin Toko";
    // Mengubah kunci LocalStorage dari "mahasiswa" menjadi "barang"
    barangData = JSON.parse(localStorage.getItem("barang")) || []; 
    sortData(currentSortColumn, isAscending, false); 
}

function logout() {
    localStorage.removeItem("logged");
    location.reload();
}

if (localStorage.getItem("logged")) {
    showCRUD();
}

// ---------------- CRUD UTAMA ----------------

function formatRupiah(number) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(number);
}

function loadTable(data) {
    let tbody = document.getElementById("tableBody");
    tbody.innerHTML = "";

    if (data.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;">Data Barang Kosong atau tidak ditemukan.</td></tr>`;
        return;
    }

    data.forEach((brg, i) => {
        // Cari index asli data di barangData untuk edit/delete
        const originalIndex = barangData.findIndex(item => item.kode === brg.kode);
        
        // Menampilkan harga dalam format Rupiah
        const hargaRupiah = formatRupiah(brg.harga);

        // Menandai stok rendah
        const stokClass = brg.stok < 10 ? 'text-danger' : '';

        tbody.innerHTML += `
            <tr>
                <td>${brg.kode}</td>
                <td>${brg.nama}</td>
                <td>${hargaRupiah}</td>
                <td class="${stokClass}">${brg.stok}</td>
                <td>
                    <button class="btn-warning" onclick="editData(${originalIndex})">Edit</button>
                    <button class="btn-danger" onclick="deleteData(${originalIndex})">Hapus</button>
                </td>
            </tr>
        `;
    });
}

function saveData() {
    let kode = document.getElementById("kode").value.toUpperCase().trim(); // Kode selalu huruf kapital
    let nama = document.getElementById("nama").value.trim();
    let harga = document.getElementById("harga").value.trim();
    let stok = document.getElementById("stok").value.trim();
    let editId = document.getElementById("editId").value;
    const isEditing = editId !== "";

    // 1. Validasi Input
    if (!kode || !nama || !harga || !stok) {
        alert("Semua field wajib diisi!");
        return;
    }
    const parsedHarga = parseInt(harga);
    const parsedStok = parseInt(stok);
    
    if (isNaN(parsedHarga) || parsedHarga <= 0) {
        alert("Harga harus berupa angka positif!");
        return;
    }
    if (isNaN(parsedStok) || parsedStok < 0) {
        alert("Stok harus berupa angka positif atau nol!");
        return;
    }

    // 2. Cek Duplikasi Kode Barang
    const duplicate = barangData.findIndex((brg, index) => 
        brg.kode === kode && (isEditing ? index !== parseInt(editId) : true)
    );

    if (duplicate !== -1) {
        alert(`Kode barang ${kode} sudah terdaftar!`);
        return;
    }

    const newBarang = { 
        kode, 
        nama, 
        harga: parsedHarga, 
        stok: parsedStok 
    };

    // 3. Simpan/Update Data
    if (isEditing) {
        barangData[editId] = newBarang;
        alert("Data barang diperbarui!");
    } else {
        barangData.push(newBarang);
        alert("Data barang ditambahkan!");
    }

    // 4. Update LocalStorage dan Tampilkan
    localStorage.setItem("barang", JSON.stringify(barangData));
    clearForm();
    sortData(currentSortColumn, isAscending, false); 
}

function editData(i) {
    let brg = barangData[i];

    document.getElementById("kode").value = brg.kode;
    document.getElementById("nama").value = brg.nama;
    document.getElementById("harga").value = brg.harga;
    document.getElementById("stok").value = brg.stok;
    document.getElementById("editId").value = i;
}

function deleteData(i) {
    if (!confirm(`Yakin ingin menghapus barang: ${barangData[i].kode} - ${barangData[i].nama}?`)) return;
    
    barangData.splice(i, 1);
    
    localStorage.setItem("barang", JSON.stringify(barangData));
    sortData(currentSortColumn, isAscending, false);
}

function clearForm() {
    document.getElementById("editId").value = "";
    document.getElementById("kode").value = "";
    document.getElementById("nama").value = "";
    document.getElementById("harga").value = "";
    document.getElementById("stok").value = "";
    document.getElementById("kode").focus(); 
}

// ---------------- PENCARIAN & PENGURUTAN ----------------

function searchData() {
    const searchTerm = document.getElementById("searchBox").value.toLowerCase().trim();
    let filteredData = barangData;

    if (searchTerm) {
        filteredData = barangData.filter(brg => 
            brg.kode.toLowerCase().includes(searchTerm) || 
            brg.nama.toLowerCase().includes(searchTerm)
        );
    }
    
    filteredData = applySorting(filteredData, currentSortColumn, isAscending);
    
    loadTable(filteredData);
}

function applySorting(data, column, isAsc) {
    return data.sort((a, b) => {
        let valA = a[column];
        let valB = b[column];

        // Jika kolom harga atau stok, bandingkan sebagai angka
        if (column === 'harga' || column === 'stok') {
            valA = parseInt(valA);
            valB = parseInt(valB);
        } else if (typeof valA === 'string') {
            valA = valA.toLowerCase();
            valB = valB.toLowerCase();
        }

        if (valA < valB) return isAsc ? -1 : 1;
        if (valA > valB) return isAsc ? 1 : -1;
        return 0;
    });
}

function sortData(column, initialSort = false, toggleDirection = true) {
    if (toggleDirection) {
        if (currentSortColumn === column) {
            isAscending = !isAscending;
        } else {
            isAscending = true;
        }
    }
    
    currentSortColumn = column;
    
    let displayData = applySorting([...barangData], currentSortColumn, isAscending);

    const searchTerm = document.getElementById("searchBox") ? document.getElementById("searchBox").value.toLowerCase().trim() : '';
    if (searchTerm) {
         displayData = displayData.filter(brg => 
            brg.kode.toLowerCase().includes(searchTerm) || 
            brg.nama.toLowerCase().includes(searchTerm)
        );
    }
    
    loadTable(displayData);
    updateSortIcons();
}

function updateSortIcons() {
    document.querySelectorAll('.sortable').forEach(th => {
        th.innerHTML = th.innerText.split(' ')[0]; 
    });

    const th = document.getElementById(`th-${currentSortColumn}`);
    if (th) {
        const icon = isAscending ? ' ▲' : ' ▼';
        th.innerHTML += icon;
    }
}
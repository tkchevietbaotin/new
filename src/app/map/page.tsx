'use client';

import React, { useState } from 'react';
import { useEcoStore } from '@/lib/store';
import {
  MapPin,
  Search,
  Filter,
  Plus,
  Battery,
  Recycle,
  Sparkles,
  Phone,
  Clock,
  Compass,
  CheckCircle2,
  X,
  Navigation,
  Layers,
  Truck,
  Sofa,
  Building2,
  ExternalLink,
  ShieldAlert,
  RotateCcw,
  Maximize2,
  ZoomIn,
  ZoomOut,
  Info,
} from 'lucide-react';
import { EcoLocation, LocationCategory } from '@/types';

export default function EcoMapPage() {
  const { locations, addLocation, resetToOfficialLocations } = useEcoStore();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [mapZoom, setMapZoom] = useState(15);
  const [activeLocation, setActiveLocation] = useState<EcoLocation>(
    locations[0] || {
      id: 'dn-dnurenco',
      name: 'Công ty Cổ phần Môi trường Đô thị Đà Nẵng (DNURENCO - Trụ sở chính)',
      category: 'household_schedule',
      categoryNameVi: 'Thu gom sinh hoạt theo tuyến/giờ & Đơn vị điều phối',
      address: '471 Núi Thành, Phường Hòa Cường Nam, Quận Hải Châu, TP. Đà Nẵng',
      city: 'Đà Nẵng',
      district: 'Hải Châu',
      distanceKm: 0.8,
      coordinates: { lat: 16.0368, lng: 108.2235 },
      acceptedMaterials: ['Rác thải sinh hoạt', 'Rác hữu cơ đô thị', 'Điều phối thu gom theo tuyến/giờ'],
      openingHours: '07:30 - 17:00 (Thu gom 24/7 theo ca)',
      phone: '0236 3822 590 / 0236 3822 092',
      verified: true,
      rewardPointsBonus: 40,
    }
  );
  const [showAddModal, setShowAddModal] = useState(false);

  // Form state for proposing new location
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<LocationCategory>('battery_recycling');
  const [newAddress, setNewAddress] = useState('');
  const [newDistrict, setNewDistrict] = useState('Hải Châu');
  const [newMaterials, setNewMaterials] = useState('');
  const [newHours, setNewHours] = useState('08:00 - 20:00');
  const [newPhone, setNewPhone] = useState('');

  // 4 Core Waste Management Categories in Da Nang
  const filterCategories = [
    {
      id: 'all',
      label: 'Tất cả điểm thu gom Đà Nẵng',
      icon: Layers,
      count: locations.length,
      badgeColor: 'bg-slate-900 text-white',
    },
    {
      id: 'household_schedule',
      label: '1. Thu gom theo tuyến/giờ (DNURENCO, 1022)',
      icon: Truck,
      count: locations.filter((l) => l.category === 'household_schedule').length,
      badgeColor: 'bg-blue-600 text-white',
    },
    {
      id: 'bulky_waste',
      label: '2. Điểm tập kết rác cồng kềnh (bàn, ghế, nệm...)',
      icon: Sofa,
      count: locations.filter((l) => l.category === 'bulky_waste').length,
      badgeColor: 'bg-amber-600 text-white',
    },
    {
      id: 'battery_recycling',
      label: '3. Điểm thu gom Pin cũ & Rác tái chế',
      icon: Battery,
      count: locations.filter((l) => l.category === 'battery_recycling').length,
      badgeColor: 'bg-rose-600 text-white',
    },
    {
      id: 'ondemand_service',
      label: '4. Dịch vụ thu gom theo yêu cầu / Doanh nghiệp',
      icon: Building2,
      count: locations.filter((l) => l.category === 'ondemand_service').length,
      badgeColor: 'bg-emerald-600 text-white',
    },
  ];

  const districts = ['all', 'Hải Châu', 'Thanh Khê', 'Sơn Trà', 'Liên Chiểu', 'Cẩm Lệ', 'Ngũ Hành Sơn'];

  // Filter locations
  const filteredLocations = locations.filter((loc) => {
    const matchCategory =
      selectedCategory === 'all' ||
      loc.category === selectedCategory ||
      (selectedCategory === 'battery_recycling' && loc.category === 'battery_ewaste') ||
      (selectedCategory === 'ondemand_service' && loc.category === 'recycling_center');

    const matchDistrict =
      selectedDistrict === 'all' ||
      loc.district?.toLowerCase().includes(selectedDistrict.toLowerCase()) ||
      loc.address.toLowerCase().includes(selectedDistrict.toLowerCase());

    const matchSearch =
      !searchQuery.trim() ||
      loc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      loc.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
      loc.acceptedMaterials.some((m) => m.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchCategory && matchDistrict && matchSearch;
  });

  const handleAddLocationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newAddress.trim()) return;

    addLocation({
      name: newName.trim(),
      category: newCategory,
      categoryNameVi:
        filterCategories.find((c) => c.id === newCategory)?.label || 'Điểm thu gom',
      address: newAddress.trim(),
      city: 'Đà Nẵng',
      district: newDistrict,
      distanceKm: +(0.5 + Math.random() * 3).toFixed(1),
      coordinates: { lat: 16.0544, lng: 108.2022 },
      acceptedMaterials: newMaterials.split(',').map((s) => s.trim()).filter(Boolean),
      openingHours: newHours,
      phone: newPhone || '1022',
      verified: false,
      rewardPointsBonus: 50,
    });

    setShowAddModal(false);
    setNewName('');
    setNewAddress('');
    setNewMaterials('');
  };

  const getCategoryTheme = (cat: LocationCategory) => {
    switch (cat) {
      case 'household_schedule':
        return {
          label: 'Thu gom theo tuyến/giờ & DNURENCO',
          tagBg: 'bg-blue-100 text-blue-900 border-blue-300',
          dotColor: 'bg-blue-600',
          icon: Truck,
        };
      case 'bulky_waste':
        return {
          label: 'Tập kết rác cồng kềnh',
          tagBg: 'bg-amber-100 text-amber-900 border-amber-300',
          dotColor: 'bg-amber-600',
          icon: Sofa,
        };
      case 'battery_recycling':
      case 'battery_ewaste':
        return {
          label: 'Điểm thu gom Pin cũ & Tái chế',
          tagBg: 'bg-rose-100 text-rose-900 border-rose-300',
          dotColor: 'bg-rose-600',
          icon: Battery,
        };
      case 'ondemand_service':
      case 'recycling_center':
        return {
          label: 'Dịch vụ thu gom theo yêu cầu',
          tagBg: 'bg-emerald-100 text-emerald-900 border-emerald-300',
          dotColor: 'bg-emerald-600',
          icon: Building2,
        };
      default:
        return {
          label: 'Điểm thu gom chuẩn hóa',
          tagBg: 'bg-slate-100 text-slate-800 border-slate-300',
          dotColor: 'bg-slate-600',
          icon: MapPin,
        };
    }
  };

  // Google Maps Direct Navigation URL
  const getGoogleMapsDirUrl = (loc: EcoLocation) => {
    return `https://www.google.com/maps/dir/?api=1&destination=${loc.coordinates.lat},${loc.coordinates.lng}&destination_place_id=${encodeURIComponent(
      loc.name
    )}`;
  };

  // Google Maps Search URL
  const getGoogleMapsSearchUrl = (loc: EcoLocation) => {
    return `https://www.google.com/maps/search/?api=1&query=${loc.coordinates.lat},${loc.coordinates.lng}&query_place_id=${encodeURIComponent(
      loc.name + ' ' + loc.address
    )}`;
  };

  return (
    <div className="max-w-7xl mx-auto space-y-5 pb-16 sm:pb-4">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold mb-2 border border-emerald-300">
            <Compass className="w-3.5 h-3.5 text-emerald-700" />
            <span>Google Maps Trực Tuyến • Hệ Thống Thu Gom TP. Đà Nẵng</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <span>Bản Đồ Thu Gom Rác Thải Đà Nẵng</span>
            <span className="text-xs px-2.5 py-1 rounded-full bg-blue-100 text-blue-800 font-bold border border-blue-200">
              Google Maps Live
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-3xl">
            Tra cứu chính xác mạng lưới thu gom rác sinh hoạt theo tuyến/giờ, các điểm tập kết rác cồng kềnh, thùng thu gom pin cũ độc hại và dịch vụ đặt xe tải theo yêu cầu tại Đà Nẵng.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={resetToOfficialLocations}
            className="px-3.5 py-2.5 rounded-2xl bg-white border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition-all shadow-2xs"
            title="Đồng bộ danh sách 12 điểm chuẩn Đà Nẵng"
          >
            <RotateCcw className="w-3.5 h-3.5 text-emerald-600" />
            <span>Đồng bộ dữ liệu chuẩn</span>
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:opacity-95 text-white font-bold text-xs sm:text-sm shadow-md shadow-emerald-600/30 flex items-center gap-1.5 transition-all transform active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Đề xuất điểm mới (+50 GP)</span>
          </button>
        </div>
      </div>

      {/* Da Nang City Official Environmental Regulation Banner */}
      <div className="p-4 rounded-3xl bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white shadow-lg space-y-3 border border-emerald-500/30">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/15 pb-2.5">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-xl bg-emerald-500/20 text-emerald-300">
              <ShieldAlert className="w-4 h-4" />
            </span>
            <span className="font-extrabold text-xs sm:text-sm tracking-wide">
              Quy Định Thu Gom & Giá Dịch Vụ Môi Trường TP. Đà Nẵng
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-emerald-300 font-bold">Đường dây nóng 24/7:</span>
            <a
              href="tel:1022"
              className="px-2.5 py-1 rounded-lg bg-emerald-500 text-slate-900 font-black hover:bg-emerald-400 transition-colors flex items-center gap-1"
            >
              <Phone className="w-3 h-3" /> 1022 Đà Nẵng
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-2.5 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/10 space-y-1">
            <span className="text-[11px] text-emerald-300 font-bold block uppercase tracking-wider">
              1. Giá Dịch Vụ Sinh Hoạt (Tối đa):
            </span>
            <p className="text-[11px] text-slate-200 leading-relaxed">
              • <b>Chung cư, nhà trọ:</b> 15.000 đ/tháng<br />
              • <b>Kiệt, hẻm:</b> 25.000 đ/tháng<br />
              • <b>Mặt tiền đường:</b> 30.000 đ/tháng
            </p>
          </div>

          <div className="p-2.5 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/10 space-y-1">
            <span className="text-[11px] text-amber-300 font-bold block uppercase tracking-wider">
              2. Rác Cồng Kềnh (Bàn, Tủ, Nệm):
            </span>
            <p className="text-[11px] text-slate-200 leading-relaxed">
              <b>TUYỆT ĐỐI KHÔNG</b> vứt chung với rác sinh hoạt. Đưa ra điểm tập kết quy định (Sơn Trà, Hải Châu) hoặc đặt lịch xe lấy tận nhà qua hotline <b>1900 0340</b> (GRAC).
            </p>
          </div>

          <div className="p-2.5 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/10 space-y-1">
            <span className="text-[11px] text-rose-300 font-bold block uppercase tracking-wider">
              3. Pin Cũ Chứa Kim Loại Nặng:
            </span>
            <p className="text-[11px] text-slate-200 leading-relaxed">
              Bỏ tại các thùng thu hồi chuyên biệt miễn phí: <b>Gogreen Home</b> (79 Nguyễn Phúc Chu), <b>Hasaki Lê Duẩn</b>, các siêu thị <b>GO! Đà Nẵng</b> và <b>Co.opmart</b>.
            </p>
          </div>
        </div>
      </div>

      {/* Filter Tabs by 4 Official Categories */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
        {filterCategories.map((cat) => {
          const Icon = cat.icon;
          const isSelected = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`p-2.5 sm:p-3 rounded-2xl border text-left transition-all flex flex-col justify-between gap-1.5 shadow-2xs cursor-pointer ${
                isSelected
                  ? 'bg-slate-900 text-white border-slate-900 shadow-md ring-2 ring-emerald-500/50'
                  : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div
                  className={`p-2 rounded-xl ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-emerald-50 text-emerald-700'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <span
                  className={`text-[11px] font-black px-2 py-0.5 rounded-full ${
                    isSelected ? 'bg-emerald-500 text-slate-950' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {cat.count}
                </span>
              </div>
              <span className="text-xs font-bold line-clamp-2 leading-tight">
                {cat.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search & District Filter Bar */}
      <div className="bg-white rounded-3xl p-4 border border-slate-200 shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          {/* Search Box */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Tìm theo tên trạm, đường phố, loại rác (pin, nệm, bàn ghế, carton, xà bần...)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 bg-slate-50/50"
            />
          </div>

          {/* District Chips */}
          <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
            <span className="text-[11px] font-bold text-slate-400 uppercase whitespace-nowrap pl-1">
              Quận:
            </span>
            {districts.map((d) => (
              <button
                key={d}
                onClick={() => setSelectedDistrict(d)}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  selectedDistrict === d
                    ? 'bg-emerald-600 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {d === 'all' ? 'Tất cả Quận' : d}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Grid: Google Maps Viewport + Location List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Real Google Maps Viewport (100% Unobstructed Google Maps) */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          {/* Clean Dedicated Map Top Bar (No overlap on map!) */}
          <div className="px-4 py-3 bg-slate-50/90 border-b border-slate-200 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <span className="relative flex h-2.5 w-2.5 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-600"></span>
              </span>
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-slate-900 truncate">
                  Đang xem: <span className="text-emerald-700">{activeLocation.name}</span>
                </p>
                <p className="text-[10px] text-slate-500 font-mono">
                  {activeLocation.coordinates.lat.toFixed(4)}, {activeLocation.coordinates.lng.toFixed(4)}
                </p>
              </div>
            </div>

            {/* Map Controls */}
            <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200 shadow-2xs shrink-0">
              <button
                onClick={() => setMapZoom((z) => Math.min(z + 1, 19))}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer"
                title="Phóng to"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                onClick={() => setMapZoom((z) => Math.max(z - 1, 11))}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer"
                title="Thu nhỏ"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <a
                href={getGoogleMapsSearchUrl(activeLocation)}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-700 transition-colors"
                title="Mở toàn màn hình Google Maps"
              >
                <Maximize2 className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* REAL 100% GOOGLE MAPS EMBED */}
          <div className="w-full h-[280px] sm:h-[360px] lg:h-[400px] relative bg-slate-100">
            <iframe
              key={`${activeLocation.id}-${mapZoom}`}
              title={`Google Maps ${activeLocation.name}`}
              src={`https://maps.google.com/maps?q=${activeLocation.coordinates.lat},${activeLocation.coordinates.lng}&hl=vi&z=${mapZoom}&output=embed`}
              className="w-full h-full border-0"
              loading="lazy"
              allowFullScreen
            />
          </div>

          {/* Active Location Detail Card */}
          <div className="p-4 sm:p-5 bg-white border-t border-slate-200 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-lg text-[10px] font-black border ${
                      getCategoryTheme(activeLocation.category).tagBg
                    }`}
                  >
                    {activeLocation.categoryNameVi}
                  </span>
                  <span className="text-[11px] font-bold text-slate-500">
                    Quận {activeLocation.district || 'Hải Châu'}
                  </span>
                </div>
                <h3 className="text-sm sm:text-base font-black text-slate-900 mt-1">
                  {activeLocation.name}
                </h3>
                <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{activeLocation.address}</span>
                </p>
              </div>

              <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-black shrink-0">
                <Sparkles className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                <span>+{activeLocation.rewardPointsBonus} GP</span>
              </div>
            </div>

            {/* Price Info or Notes if available */}
            {activeLocation.priceInfo && (
              <div className="p-2 rounded-xl bg-blue-50 border border-blue-200 text-[11px] text-blue-900 font-semibold flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span><b>Biểu giá:</b> {activeLocation.priceInfo}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
              <div className="flex flex-wrap items-center gap-3 text-slate-600">
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400" /> {activeLocation.openingHours}
                </span>
                <a
                  href={`tel:${activeLocation.phone.split('/')[0].trim()}`}
                  className="flex items-center gap-1 text-emerald-700 font-bold hover:underline"
                >
                  <Phone className="w-3.5 h-3.5" /> {activeLocation.phone}
                </a>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <a
                  href={getGoogleMapsDirUrl(activeLocation)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto justify-center px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-xs"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Chỉ đường Google Maps</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Scrollable List of Locations (12 Verified Da Nang Points) */}
        <div className="lg:col-span-5 space-y-3 lg:h-[660px] lg:overflow-y-auto lg:pr-1">
          <div className="flex items-center justify-between pb-1 px-1">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Danh sách {filteredLocations.length} địa điểm thu gom:
            </span>
            <span className="text-[11px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
              TP. Đà Nẵng
            </span>
          </div>

          {filteredLocations.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-3xl border border-slate-200 text-slate-400 space-y-2">
              <MapPin className="w-8 h-8 mx-auto text-slate-300" />
              <p className="text-xs font-semibold">Không tìm thấy địa điểm phù hợp trong bộ lọc.</p>
              <button
                onClick={() => {
                  setSelectedCategory('all');
                  setSelectedDistrict('all');
                  setSearchQuery('');
                }}
                className="text-xs text-emerald-600 font-bold hover:underline"
              >
                Xem tất cả 12 điểm Đà Nẵng
              </button>
            </div>
          ) : (
            filteredLocations.map((loc) => {
              const isSelected = activeLocation.id === loc.id;
              const theme = getCategoryTheme(loc.category);
              const Icon = theme.icon;

              return (
                <div
                  key={loc.id}
                  onClick={() => {
                    setActiveLocation(loc);
                    setMapZoom(16);
                  }}
                  className={`p-4 rounded-3xl border transition-all cursor-pointer space-y-3 ${
                    isSelected
                      ? 'bg-emerald-50/80 border-emerald-400 shadow-md ring-2 ring-emerald-400/50 scale-[1.01]'
                      : 'bg-white hover:bg-slate-50/80 border-slate-200 hover:border-slate-300 shadow-2xs'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <div
                        className={`p-2 rounded-2xl shrink-0 ${
                          isSelected ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>

                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold border ${theme.tagBg}`}
                          >
                            {theme.label}
                          </span>
                          <span className="text-[10px] text-slate-400 font-bold">
                            Quận {loc.district || 'Đà Nẵng'}
                          </span>
                        </div>
                        <h4 className="text-xs sm:text-sm font-black text-slate-900 mt-1 leading-snug">
                          {loc.name}
                        </h4>
                        <p className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                          <span>{loc.address}</span>
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-xs font-black text-emerald-700 block">
                        ~{loc.distanceKm} km
                      </span>
                      <span className="text-[10px] text-amber-700 font-bold bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200 mt-0.5 inline-block">
                        +{loc.rewardPointsBonus} GP
                      </span>
                    </div>
                  </div>

                  {/* Materials Accepted Tags */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {loc.acceptedMaterials.map((mat, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-medium border border-slate-200"
                      >
                        {mat}
                      </span>
                    ))}
                  </div>

                  {/* Notes / Price info */}
                  {loc.notes && (
                    <p className="text-[11px] text-slate-600 leading-relaxed italic bg-slate-50/80 p-2 rounded-xl border border-slate-100">
                      💡 {loc.notes}
                    </p>
                  )}

                  {/* Footer Actions */}
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px]">
                    <span className="text-slate-500 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {loc.openingHours}
                    </span>

                    <div className="flex items-center gap-2">
                      <a
                        href={`tel:${loc.phone.split('/')[0].trim()}`}
                        onClick={(e) => e.stopPropagation()}
                        className="text-emerald-700 font-bold hover:underline flex items-center gap-1"
                      >
                        <Phone className="w-3 h-3" /> {loc.phone}
                      </a>
                      <a
                        href={getGoogleMapsDirUrl(loc)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="p-1 rounded-lg hover:bg-slate-200 text-slate-600"
                        title="Mở chỉ đường trên Google Maps"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Propose Location Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-lg w-full border border-slate-200 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Đề Xuất Điểm Thu Gom Rác Tại Đà Nẵng
                  </h3>
                  <p className="text-xs text-slate-500">
                    Đóng góp địa điểm thu gom mới để nhận +50 Green Points
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddLocationSubmit} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Tên điểm thu gom / Đơn vị *</label>
                <input
                  type="text"
                  required
                  placeholder="VD: Điểm thu gom Pin cũ Circle K Nguyễn Văn Linh"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Hình thức / Loại rác *</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as LocationCategory)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  >
                    <option value="household_schedule">Thu gom sinh hoạt theo giờ</option>
                    <option value="bulky_waste">Tập kết rác cồng kềnh</option>
                    <option value="battery_recycling">Thu gom Pin cũ & Rác tái chế</option>
                    <option value="ondemand_service">Thu gom theo yêu cầu / Doanh nghiệp</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Quận / Huyện Đà Nẵng *</label>
                  <select
                    value={newDistrict}
                    onChange={(e) => setNewDistrict(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  >
                    <option value="Hải Châu">Quận Hải Châu</option>
                    <option value="Thanh Khê">Quận Thanh Khê</option>
                    <option value="Sơn Trà">Quận Sơn Trà</option>
                    <option value="Liên Chiểu">Quận Liên Chiểu</option>
                    <option value="Cẩm Lệ">Quận Cẩm Lệ</option>
                    <option value="Ngũ Hành Sơn">Quận Ngũ Hành Sơn</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Địa chỉ cụ thể *</label>
                <input
                  type="text"
                  required
                  placeholder="Số nhà, tên đường, phường..."
                  value={newAddress}
                  onChange={(e) => setNewAddress(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Vật liệu tiếp nhận (ngăn cách bằng dấu phẩy)</label>
                <input
                  type="text"
                  placeholder="VD: Pin tiểu, Vỏ hộp sữa, Giường tủ cũ..."
                  value={newMaterials}
                  onChange={(e) => setNewMaterials(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Giờ tiếp nhận</label>
                  <input
                    type="text"
                    value={newHours}
                    onChange={(e) => setNewHours(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Hotline / Số điện thoại</label>
                  <input
                    type="text"
                    placeholder="VD: 0236 3822 590"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all"
                >
                  Gửi Đề Xuất (+50 GP)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

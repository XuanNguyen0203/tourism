// src/components/HiddenQuest/HiddenQuestDebug.jsx
import React, { useState } from 'react';
import './HiddenQuestDebug.css';

const HiddenQuestDebug = ({ userLocation, onSpawnSuccess, onTestClaim }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [rarity, setRarity] = useState('COMMON');
    const [statusMsg, setStatusMsg] = useState('');
    const [loading, setLoading] = useState(false);

    const togglePanel = () => setIsOpen(!isOpen);

    const handleSpawn = async (type) => {
        if (!userLocation) {
            setStatusMsg("❌ Lỗi: Chưa xác định được vị trí GPS hiện tại!");
            return;
        }

        setLoading(true);
        setStatusMsg("⏳ Đang gửi yêu cầu sinh ảo...");

        try {
            const token = localStorage.getItem('access_token');
            if (!token) {
                throw new Error("Vui lòng đăng nhập trước");
            }

            const response = await fetch('http://localhost:8000/api/v1/hidden/debug-spawn', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    task_type: type,
                    latitude: userLocation.lat,
                    longitude: userLocation.lng,
                    rarity: rarity
                })
            });

            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.detail || "Sinh thất bại");
            }

            setStatusMsg(`✅ Thành công! Đã sinh ${type} độ hiếm ${rarity} tại toạ độ.`);
            
            if (onSpawnSuccess) {
                // Fetch list of active tasks from parent
                onSpawnSuccess();
            }
        } catch (err) {
            console.error(err);
            setStatusMsg(`❌ Lỗi: ${err.message || 'Lỗi server'}`);
        } finally {
            setLoading(false);
        }
    };

    const handleTestClaimClick = () => {
        if (onTestClaim) {
            onTestClaim({
                spawn_id: "00000000-0000-0000-0000-000000000000",
                task_type: "CHEST",
                target_id: "00000000-0000-0000-0000-000000000000",
                latitude: userLocation?.lat || 21.0285,
                longitude: userLocation?.lng || 105.8542,
                rarity: rarity,
                title: `Rương ${rarity} (Test Animation)`,
                description: `Một rương báu độ hiếm ${rarity} được dùng để kiểm thử hiệu ứng đồ họa.`
            });
        }
    };

    return (
        <>
            {/* Floating FAB */}
            <div className="debug-fab" onClick={togglePanel} title="Chế độ nhà phát triển">
                🛠️
            </div>

            {/* Debug Panel */}
            {isOpen && (
                <div className="debug-panel">
                    <div className="debug-header">
                        <h3>DEBUG GAMIFICATION</h3>
                        <button className="debug-close" onClick={togglePanel}>✕</button>
                    </div>

                    <div className="debug-section">
                        <label className="debug-label">1. CHỌN ĐỘ HIẾM (RARITY)</label>
                        <select 
                            className="debug-select" 
                            value={rarity} 
                            onChange={(e) => setRarity(e.target.value)}
                        >
                            <option value="COMMON">COMMON (Thường)</option>
                            <option value="RARE">RARE (Hiếm)</option>
                            <option value="EPIC">EPIC (Sử thi)</option>
                            <option value="LEGENDARY">LEGENDARY (Thần thoại)</option>
                        </select>
                    </div>

                    <div className="debug-section">
                        <label className="debug-label">2. ĐIỀU KHIỂN SINH MÃ</label>
                        <button 
                            className="debug-btn btn-primary" 
                            onClick={() => handleSpawn('CHEST')}
                            disabled={loading}
                        >
                            📦 Sinh Rương Kho Báu
                        </button>
                        <button 
                            className="debug-btn btn-secondary" 
                            onClick={() => handleSpawn('DYNAMIC_QUEST')}
                            disabled={loading}
                        >
                            🔮 Sinh Sự Kiện Doanh Nghiệp
                        </button>
                    </div>

                    <div className="debug-section">
                        <label className="debug-label">3. KIỂM THỬ GIAO DIỆN (UI)</label>
                        <button 
                            className="debug-btn btn-accent" 
                            onClick={handleTestClaimClick}
                        >
                            ✨ Chạy thử Animation Rương
                        </button>
                    </div>

                    {statusMsg && (
                        <div className="debug-status">
                            {statusMsg}
                        </div>
                    )}
                    
                    {userLocation ? (
                        <div style={{ fontSize: '10px', color: '#747d8c', marginTop: '10px', textAlign: 'center' }}>
                            GPS: {userLocation.lat.toFixed(5)}, {userLocation.lng.toFixed(5)}
                        </div>
                    ) : (
                        <div style={{ fontSize: '10px', color: '#ff7675', marginTop: '10px', textAlign: 'center' }}>
                            ⚠️ Không tìm thấy toạ độ GPS
                        </div>
                    )}
                </div>
            )}
        </>
    );
};

export default HiddenQuestDebug;

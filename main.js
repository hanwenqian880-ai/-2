/* ========================================
   韩文倩个人网站 v3 — 共享交互逻辑
   ======================================== */

(function() {
    'use strict';

    // ---- 导航滚动效果 ----
    var gnav = document.getElementById('gnav');
    if (gnav) {
        window.addEventListener('scroll', function() {
            gnav.classList.toggle('scrolled', window.scrollY > 40);
        }, { passive: true });
    }

    // ---- 移动端菜单 ----
    var burger = document.getElementById('burger');
    var mobileMenu = document.getElementById('mobileMenu');
    if (burger && mobileMenu) {
        burger.addEventListener('click', function() {
            burger.classList.toggle('open');
            mobileMenu.classList.toggle('open');
            document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
        });
        mobileMenu.querySelectorAll('a').forEach(function(link) {
            link.addEventListener('click', function() {
                burger.classList.remove('open');
                mobileMenu.classList.remove('open');
                document.body.style.overflow = '';
            });
        });
    }

    // ---- 首页流体粒子 ----
    var heroCanvas = document.getElementById('heroCanvas');
    if (heroCanvas) {
        var ctx = heroCanvas.getContext('2d');
        var particles = [];
        var mouseX = -1000, mouseY = -1000;

        function resize() {
            heroCanvas.width = heroCanvas.parentElement.offsetWidth;
            heroCanvas.height = heroCanvas.parentElement.offsetHeight;
        }
        resize();
        window.addEventListener('resize', resize);

        // 暖色粒子
        var count = Math.min(80, Math.floor(window.innerWidth * 0.06));
        for (var i = 0; i < count; i++) {
            var hue = 20 + Math.random() * 30;
            particles.push({
                x: Math.random() * heroCanvas.width,
                y: Math.random() * heroCanvas.height,
                vx: (Math.random() - 0.5) * 0.4,
                vy: (Math.random() - 0.5) * 0.4,
                r: Math.random() * 2.5 + 0.8,
                color: 'hsla(' + hue + ', 55%, 55%, ' + (Math.random() * 0.4 + 0.1) + ')'
            });
        }

        document.addEventListener('mousemove', function(e) {
            mouseX = e.clientX;
            mouseY = e.clientY;
        });

        function draw() {
            ctx.clearRect(0, 0, heroCanvas.width, heroCanvas.height);

            // 连线
            for (var i = 0; i < particles.length; i++) {
                for (var j = i + 1; j < particles.length; j++) {
                    var dx = particles[i].x - particles[j].x;
                    var dy = particles[i].y - particles[j].y;
                    var d = Math.sqrt(dx * dx + dy * dy);
                    if (d < 140) {
                        ctx.beginPath();
                        ctx.strokeStyle = 'rgba(200,121,65,' + ((1 - d / 140) * 0.07) + ')';
                        ctx.lineWidth = 0.6;
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.stroke();
                    }
                }
            }

            // 粒子
            for (var k = 0; k < particles.length; k++) {
                var p = particles[k];
                var dmx = mouseX - p.x;
                var dmy = mouseY - p.y;
                var dmd = Math.sqrt(dmx * dmx + dmy * dmy);
                if (dmd < 180) {
                    var f = (180 - dmd) / 180 * 0.015;
                    p.vx += dmx * f;
                    p.vy += dmy * f;
                }
                p.vx *= 0.985;
                p.vy *= 0.985;
                p.x += p.vx;
                p.y += p.vy;
                if (p.x < 0 || p.x > heroCanvas.width) p.vx *= -1;
                if (p.y < 0 || p.y > heroCanvas.height) p.vy *= -1;

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = p.color;
                ctx.fill();
            }
            requestAnimationFrame(draw);
        }
        draw();
    }

    // ---- 滚动进入动画 ----
    function setupReveal() {
        var els = document.querySelectorAll('.reveal');
        if (!els.length) return;

        var observer = new IntersectionObserver(function(entries) {
            entries.forEach(function(entry) {
                if (entry.isIntersecting) {
                    var delay = 0;
                    var parent = entry.target.parentElement;
                    if (parent) {
                        var siblings = Array.from(parent.children).filter(function(c) {
                            return c.classList.contains('reveal');
                        });
                        delay = siblings.indexOf(entry.target) * 80;
                    }
                    setTimeout(function() {
                        entry.target.classList.add('visible');
                    }, delay);
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });

        els.forEach(function(el) { observer.observe(el); });
    }
    setupReveal();

    // ---- 数字动画 ----
    function animateNumbers() {
        var nums = document.querySelectorAll('.stat-num[data-target]');
        if (!nums.length) return;

        var observer = new IntersectionObserver(function(entries) {
            entries.forEach(function(entry) {
                if (entry.isIntersecting) {
                    var el = entry.target;
                    var target = parseInt(el.getAttribute('data-target'), 10);
                    var dur = 1200, start = null;

                    function step(ts) {
                        if (!start) start = ts;
                        var p = Math.min((ts - start) / dur, 1);
                        var eased = 1 - Math.pow(1 - p, 3);
                        el.textContent = Math.floor(eased * target);
                        if (p < 1) requestAnimationFrame(step);
                        else el.textContent = target;
                    }
                    requestAnimationFrame(step);
                    observer.unobserve(el);
                }
            });
        }, { threshold: 0.5 });

        nums.forEach(function(el) { observer.observe(el); });
    }
    animateNumbers();

    // ---- 作品筛选 ----
    var filterBtns = document.querySelectorAll('.filter-btn');
    var projCards = document.querySelectorAll('.proj-card[data-cat]');

    filterBtns.forEach(function(btn) {
        btn.addEventListener('click', function() {
            filterBtns.forEach(function(b) { b.classList.remove('active'); });
            btn.classList.add('active');

            var cat = btn.getAttribute('data-filter');
            projCards.forEach(function(card) {
                if (cat === 'all' || card.getAttribute('data-cat') === cat) {
                    card.classList.remove('hidden');
                } else {
                    card.classList.add('hidden');
                }
            });
        });
    });

    // ---- 作品模态框 ----
    var overlay = document.getElementById('modalOverlay');
    var modalContent = document.getElementById('modalContent');
    var modalClose = document.getElementById('modalClose');

    // 项目详情数据
    var projectData = {
        litnote: {
            title: 'LitNote — 文献管理小程序',
            role: '产品设计 & 开发 · 2025.09 — 2025.12',
            desc: '针对课题组文献重复上传、管理混乱痛点，开发多人共享文献管理小程序。',
            points: [
                '设计单篇/批量上传功能，对接查重API，自动校验文献重复度，支持自定义阈值设置',
                '搭建数据库持久化存储，设计管理员/成员双角色权限体系，保障文献安全',
                '实现文献检索、批量管理、Excel导出、PDF下载，支持多人实时协作'
            ],
            link: 'https://www.figma.com/design/RML2QXfDpq7XZi1vfwqleW/Untitled?node-id=1-2',
            linkText: '查看 Figma 设计稿'
        },
        hongqi: {
            title: '红旗渠水文化 · 文旅App',
            role: '项目负责人 · 2023.05 — 2023.12',
            desc: '带队开展田野调查，访谈50+游客、10+景区工作人员，发放200+份问卷，输出完整PRD与高保真原型。',
            points: [
                '用户调研与需求定义：梳理核心痛点（文化感知弱、互动性差、纪念消费弱），输出5000字用户需求报告',
                'app架构与功能规划：规划文化导览、互动体验、文创商城3大核心模块；完成用户画像、用户旅程地图，输出完整PRD文档',
                '原型设计与交互落地：使用墨刀完成15+页面高保真原型设计，组织团队评审并迭代优化',
                '项目成果：获省级水文化创新设计大赛优秀奖'
            ],
            link: 'https://www.figma.com/design/Yp0yLhKsa0LyoLl3dxlEZ4/Untitled?node-id=1-2&t=L8ZTGJzHSmvNC8qY-0',
            linkText: '查看 Figma 设计稿'
        },
        battery: {
            title: '镁电池新能源 · 产品商业规划',
            role: '核心成员 · 2023.09 — 2024.02',
            desc: '研读20+行业报告，完成储能行业市场规模测算与竞品对标分析，输出完整商业计划书。',
            points: [
                '市场与竞品分析：完成储能行业市场规模测算、政策分析、竞品对标，梳理镁电池"高安全、低成本"差异化优势',
                '产品定位与用户设计：绘制目标用户画像，拆解用户核心需求（续航、安全、性价比），定义产品核心参数与功能边界',
                '商业模式与路径规划：设计"产品销售+运维服务"双盈利模式，规划3阶段产品落地路径',
                '项目成果：获校级二等奖，形成完整的新能源产品商业规划方案'
            ],
            link: 'https://folderport.com/zh/access/hP9GWfzWqN',
            linkText: '查看项目展示'
        },
        hotel: {
            title: '酒店智能运营管理系统',
            role: '负责人 · 2022.09 — 2022.12',
            desc: '明确酒店运营核心指标，搭建数据监控看板，建立日/周/月数据复盘机制。',
            points: [
                '需求拆解与目标设定：明确酒店运营核心指标，拆解定价、房态、营销、成本4大运营需求',
                '数据监控与复盘机制：搭建数据监控看板，建立日/周/月数据复盘机制，快速定位异常并驱动策略调整',
                '动态定价与成本优化：基于数据制定动态定价策略与成本优化方案，形成"数据-策略-效果"闭环，入住率与营收显著提升',
                '项目成果：获全国一等奖（Cesim商业模拟）'
            ],
            link: null
        }
    };

    // 点击项目卡片打开模态框
    document.querySelectorAll('.proj-card[data-modal]').forEach(function(card) {
        card.style.cursor = 'pointer';
        card.addEventListener('click', function(e) {
            // 如果点的是外链，不打开模态框
            if (e.target.closest('.proj-link')) return;

            var key = card.getAttribute('data-modal');
            var data = projectData[key];
            if (!data || !overlay) return;

            var html = '<h2 class="modal-title">' + data.title + '</h2>';
            html += '<p class="modal-role">' + data.role + '</p>';
            html += '<p class="modal-desc">' + data.desc + '</p>';
            html += '<h4 class="modal-section-title">核心亮点</h4>';
            html += '<ul class="modal-points">';
            data.points.forEach(function(pt) {
                html += '<li>' + pt + '</li>';
            });
            html += '</ul>';
            if (data.link) {
                html += '<a href="' + data.link + '" target="_blank" rel="noopener" class="modal-link">';
                html += '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3"/></svg>';
                html += data.linkText + '</a>';
            }

            modalContent.innerHTML = html;
            overlay.classList.add('open');
            document.body.style.overflow = 'hidden';
        });
    });

    // 关闭模态框
    function closeModal() {
        if (overlay) {
            overlay.classList.remove('open');
            document.body.style.overflow = '';
        }
    }

    if (modalClose) modalClose.addEventListener('click', closeModal);
    if (overlay) {
        overlay.addEventListener('click', function(e) {
            if (e.target === overlay) closeModal();
        });
    }
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') closeModal();
    });

    // ---- 首页hero入场动画 ----
    var heroText = document.querySelector('.hero-text');
    var heroAvatar = document.querySelector('.hero-avatar');
    if (heroText) {
        heroText.style.opacity = '0';
        heroText.style.transform = 'translateY(30px)';
        heroText.style.transition = 'all .8s cubic-bezier(0,0,.2,1)';
        setTimeout(function() {
            heroText.style.opacity = '1';
            heroText.style.transform = 'translateY(0)';
        }, 200);
    }
    if (heroAvatar) {
        heroAvatar.style.opacity = '0';
        heroAvatar.style.transform = 'translateY(30px) scale(0.95)';
        heroAvatar.style.transition = 'all .8s cubic-bezier(0,0,.2,1) .25s';
        setTimeout(function() {
            heroAvatar.style.opacity = '1';
            heroAvatar.style.transform = 'translateY(0) scale(1)';
        }, 200);
    }

})();

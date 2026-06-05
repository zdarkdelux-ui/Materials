/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Product, FAQItem, WidgetCustomization, UserSessionContext } from './types';

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: "112823",
    name: "Дивертор для смесителя поворотный IDDIS 997BC148SM-2",
    category: "Запчасти",
    price: 590.0,
    description: "Поворотный латунный дивертор для смесителя IDDIS. Высота 48 мм, стандарт резьбы M22x1,5, выполнен из износостойкой высококачественной латуни.",
    rating: 4.6,
    image: "https://materials.ru/rails/active_storage/representations/redirect/eyJfcmFpbHMiOnsibWVzc2FnZSI6IkJBaHBBeG9YZHc9PSIsImV4cCI6bnVsbCwicHVyIjoiYmxvYl9pZCJ9fQ==--9e0fd917e2f2c2b1d7872611a0e7f9a55e774b1a/eyJfcmFpbHMiOnsibWVzc2FnZSI6IkJBaDdDRG9MWm05eWJXRjBTU0lJYW5CbkJqb0dSVlE2RW5KbGMybDZaVjkwYjE5bWFYUmJCMmtDV0FKcEFsZ0NPZ3B6WVhabGNuc0hPZ3B6ZEhKcGNGUTZESEYxWVd4cGRIbHBVQT09IiwiZXhwIjpudWxsLCJwdXIiOiJ2YXJpYXRpb24ifX0=--4436de139bc7e6f97566b204323b08cef8752598/997BC148SM-2_photo_3d_01.jpg",
    stock: 0,
    tags: ["дивертор", "iddis", "запчасти", "смеситель", "латунь"]
  },
  {
    id: "112825",
    name: "Картридж для смесителя кнопочный IDDIS 999C35H5SM",
    category: "Запчасти",
    price: 941.0,
    description: "Керамический кнопочный картридж диаметром 35 мм с фиксирующими ножками. Полностью совместим со смесителями IDDIS. Корпус изготовлен из термостойкого полиамида.",
    rating: 4.5,
    image: "https://materials.ru/rails/active_storage/representations/redirect/eyJfcmFpbHMiOnsibWVzc2FnZSI6IkJBaHBBemtYZHc9PSIsImV4cCI6bnVsbCwicHVyIjoiYmxvYl9pZCJ9fQ==--da6a00cd023373c325ed5db121852f4fddd2b84a/eyJfcmFpbHMiOnsibWVzc2FnZSI6IkJBaDdDRG9MWm05eWJXRjBTU0lJYW5CbkJqb0dSVlE2RW5KbGMybDZaVjkwYjE5bWFYUmJCMmtDV0FKcEFsZ0NPZ3B6WVhabGNuc0hPZ3B6ZEhKcGNGUTZESEYxWVd4cGRIbHBVQT09IiwiZXhwIjpudWxsLCJwdXIiOiJ2YXJpYXRpb24ifX0=--4436de139bc7e6f97566b204323b08cef8752598/999C35H5SM_photo_3d_01.jpg",
    stock: 15,
    tags: ["картридж", "iddis", "запчасти", "смеситель", "керамика"]
  },
  {
    id: "112826",
    name: "Изолятор кран-буксы Copter IDDIS 953COP01SM",
    category: "Запчасти",
    price: 135.0,
    description: "Пластиковый изолятор кран-буксы серии Copter от компании IDDIS. Предотвращает нежелательный непосредственный контакт металлических деталей и продлевает службу смесителя.",
    rating: 4.3,
    image: "https://materials.ru/rails/active_storage/representations/redirect/eyJfcmFpbHMiOnsibWVzc2FnZSI6IkJBaHBBMGtYZHc9PSIsImV4cCI6bnVsbCwicHVyIjoiYmxvYl9pZCJ9fQ==--c4844fc9d4f03102932076727b97d42b2053eff6/eyJfcmFpbHMiOnsibWVzc2FnZSI6IkJBaDdDRG9MWm05eWJXRjBTU0lJYW5CbkJqb0dSVlE2RW5KbGMybDZaVjkwYjE5bWFYUmJCMmtDV0FKcEFsZ0NPZ3B6WVhabGNuc0hPZ3B6ZEhKcGNGUTZESEYxWVd4cGRIbHBVQT09IiwiZXhwIjpudWxsLCJwdXIiOiJ2YXJpYXRpb24ifX0=--4436de139bc7e6f97566b204323b08cef8752598/953COP01SM_photo_3d_01.jpg",
    stock: 15,
    tags: ["изолятор", "iddis", "copter", "запчасти"]
  },
  {
    id: "112828",
    name: "Комплект 3 в 1 с подвесным унитазом IDDIS BASBQ01i73",
    category: "Унитазы",
    price: 39990.0,
    description: "Суперкомплект 3-в-1: прочный безободковый подвесной унитаз со сливом Торнадо, стальная инсталляционная рама с бачком, антибактериальное дюропластовое сиденье и клавиша хром определяемого цвета.",
    rating: 4.9,
    image: "https://materials.ru/rails/active_storage/representations/redirect/eyJfcmFpbHMiOnsibWVzc2FnZSI6IkJBaHBBMmdYZHc9PSIsImV4cCI6bnVsbCwicHVyIjoiYmxvYl9pZCJ9fQ==--d5b80e3711def63b3382c8eca3612bc5f1a0ab3b/eyJfcmFpbHMiOnsibWVzc2FnZSI6IkJBaDdDRG9MWm05eWJXRjBTU0lJYW5CbkJqb0dSVlE2RW5KbGMybDZaVjkwYjE5bWFYUmJCMmtDV0FKcEFsZ0NPZ3B6WVhabGNuc0hPZ3B6ZEhKcGNGUTZESEYxWVd4cGRIbHBVQT09IiwiZXhwIjpudWxsLCJwdXIiOiJ2YXJpYXRpb24ifX0=--4436de139bc7e6f97566b204323b08cef8752598/BASBQ01i73_photo_3d_01.jpg",
    stock: 8,
    tags: ["унитаз", "инсталляция", "комплект", "iddis", "подвесной"]
  },
  {
    id: "112829",
    name: "Комплект 3 в 1 с подвесным унитазом IDDIS BASB010i73",
    category: "Унитазы",
    price: 38890.0,
    description: "Подвесной комплект 3-в-1: подвесной безободковый унитаз округлой формы из сантехнического фарфора, прочная монтажная рама с клавишей хром. Каскадный слив со скрытым крепежом.",
    rating: 4.8,
    image: "https://materials.ru/rails/active_storage/representations/redirect/eyJfcmFpbHMiOnsibWVzc2FnZSI6IkJBaHBBM2dYZHc9PSIsImV4cCI6bnVsbCwicHVyIjoiYmxvYl9pZCJ9fQ==--fadc78123f6be9c0e88423165e7d52a1f5120517/eyJfcmFpbHMiOnsibWVzc2FnZSI6IkJBaDdDRG9MWm05eWJXRjBTU0lJYW5CbkJqb0dSVlE2RW5KbGMybDZaVjkwYjE5bWFYUmJCMmtDV0FKcEFsZ0NPZ3B6WVhabGNuc0hPZ3B6ZEhKcGNGUTZESEYxWVd4cGRIbHBVQT09IiwiZXhwIjpudWxsLCJwdXIiOiJ2YXJpYXRpb24ifX0=--4436de139bc7e6f97566b204323b08cef8752598/BASB010i73_photo_3d_01.jpg",
    stock: 15,
    tags: ["унитаз", "инсталляция", "комплект", "iddis", "подвесной"]
  },
  {
    id: "112830",
    name: "Комплект 3 в 1 с прямоугольным унитазом IDDIS BASBI01i73",
    category: "Унитазы",
    price: 39490.0,
    description: "Монтажный комплект: прямоугольный подвесной безободковый унитаз из фарфора, стальная инсталляция, хромированная кнопка и тонкое быстросъемное сиденье с микролифтом.",
    rating: 4.9,
    image: "https://materials.ru/rails/active_storage/representations/redirect/eyJfcmFpbHMiOnsibWVzc2FnZSI6IkJBaHBBMzRYZHc9PSIsImV4cCI6bnVsbCwicHVyIjoiYmxvYl9pZCJ9fQ==--df6eed6e24f0377998d10a09afb569d4d20861e5/eyJfcmFpbHMiOnsibWVzc2FnZSI6IkJBaDdDRG9MWm05eWJXRjBTU0lJYW5CbkJqb0dSVlE2RW5KbGMybDZaVjkwYjE5bWFYUmJCMmtDV0FKcEFsZ0NPZ3B6WVhabGNuc0hPZ3B6ZEhKcGNGUTZESEYxWVd4cGRIbHBVQT09IiwiZXhwIjpudWxsLCJwdXIiOiJ2YXJpYXRpb24ifX0=--4436de139bc7e6f97566b204323b08cef8752598/BASBI01i73_photo_3d_01.jpg",
    stock: 15,
    tags: ["унитаз", "инсталляция", "прямоугольный", "iddis", "подвесной"]
  },
  {
    id: "112831",
    name: "Комплект 3 в 1 с овальным унитазом IDDIS BASC010i73",
    category: "Унитазы",
    price: 38990.0,
    description: "Комплект инсталляции 3-в-1 с овальным подвесным унитазом, дюропластовым сиденьем с микролифтом, стальной рамой и клавишей хром. Красивая и надежная конструкция для санузла.",
    rating: 4.7,
    image: "https://materials.ru/rails/active_storage/representations/redirect/eyJfcmFpbHMiOnsibWVzc2FnZSI6IkJBaHBBNXNYZHc9PSIsImV4cCI6bnVsbCwicHVyIjoiYmxvYl9pZCJ9fQ==--6733844b671769fbf29401af5cd57322fa99a5c5/eyJfcmFpbHMiOnsibWVzc2FnZSI6IkJBaDdDRG9MWm05eWJXRjBTU0lJYW5CbkJqb0dSVlE2RW5KbGMybDZaVjkwYjE5bWFYUmJCMmtDV0FKcEFsZ0NPZ3B6WVhabGNuc0hPZ3B6ZEhKcGNGUTZESEYxWVd4cGRIbHBVQT09IiwiZXhwIjpudWxsLCJwdXIiOiJ2YXJpYXRpb24ifX0=--4436de139bc7e6f97566b204323b08cef8752598/BASC010i73_photo_3d_01.jpg",
    stock: 15,
    tags: ["унитаз", "инсталляция", "овальный", "iddis", "подвесной"]
  },
  {
    id: "112864",
    name: "Тумба подвесная Torrбелый матовый 80 см TOR80WMi95K",
    category: "Мебель",
    price: 35990.0,
    description: "Матовый белый готовый подвесной мебельный комплект Torr (ширина 80 см). Идёт со столешницей МДФ макадамия орех, влагостойким фасадом с эмалированным покрытием и доводчиками Hettich.",
    rating: 4.8,
    image: "https://materials.ru/rails/active_storage/representations/redirect/eyJfcmFpbHMiOnsibWVzc2FnZSI6IkJBaHBBNThZZHc9PSIsImV4cCI6bnVsbCwicHVyIjoiYmxvYl9pZCJ9fQ==--e62fc55fc82eca3e4c85c7e126cf6f0ba8308438/eyJfcmFpbHMiOnsibWVzc2FnZSI6IkJBaDdDRG9MWm05eWJXRjBTU0lJYW5CbkJqb0dSVlE2RW5KbGMybDZaVjkwYjE5bWFYUmJCMmtDV0FKcEFsZ0NPZ3B6WVhabGNuc0hPZ3B6ZEhKcGNGUTZESEYxWVd4cGRIbHBVQT09IiwiZXhwIjpudWxsLCJwdXIiOiJ2YXJpYXRpb24ifX0=--4436de139bc7e6f97566b204323b08cef8752598/TOR80WMi95K_photo_3d_01.jpg",
    stock: 0,
    tags: ["тумба", "мебель", "torr", "iddis", "столешница", "орех"]
  },
  {
    id: "112865",
    name: "Тумба подвесная Torr темно-серая 80 см TOR80DVi95K",
    category: "Мебель",
    price: 39490.0,
    description: "Многофункциональная подвесная темно-серая тумба Torr шириной 80 см со столешницей МДФ в цвете дуб верона. Австрийская фурнитура Hettich с автодоводчиками плавного хода.",
    rating: 4.8,
    image: "https://materials.ru/rails/active_storage/representations/redirect/eyJfcmFpbHMiOnsibWVzc2FnZSI6IkJBaHBBNk1ZZHc9PSIsImV4cCI6bnVsbCwicHVyIjoiYmxvYl9pZCJ9fQ==--e4a96fbd405ac07728577ca0f25da64cdf91c1fd/eyJfcmFpbHMiOnsibWVzc2FnZSI6IkJBaDdDRG9MWm05eWJXRjBTU0lJYW5CbkJqb0dSVlE2RW5KbGMybDZaVjkwYjE5bWFYUmJCMmtDV0FKcEFsZ0NPZ3B6WVhabGNuc0hPZ3B6ZEhKcGNGUTZESEYxWVd4cGRIbHBVQT09IiwiZXhwIjpudWxsLCJwdXIiOiJ2YXJpYXRpb24ifX0=--4436de139bc7e6f97566b204323b08cef8752598/TOR80DVi95K_photo_3d_01.jpg",
    stock: 0,
    tags: ["тумба", "мебель", "torr", "iddis", "столешница", "серый"]
  },
  {
    id: "112866",
    name: "Тумба подвесная Torr белый матовый дуб верона 80 см",
    category: "Мебель",
    price: 35990.0,
    description: "Белая матовая подвесная тумба со столешницей МДФ в цвете дуб верона (80 см). Изящное влагостойкое ПВХ-покрытие фасадов и надежные навесные механизмы с доводчиками Hettich.",
    rating: 4.7,
    image: "https://materials.ru/rails/active_storage/representations/redirect/eyJfcmFpbHMiOnsibWVzc2FnZSI6IkJBaHBBMlVZZHc9PSIsImV4cCI6bnVsbCwicHVyIjoiYmxvYl9pZCJ9fQ==--39fc757f57b82bf897a615c4af001c47aa7546a7/eyJfcmFpbHMiOnsibWVzc2FnZSI6IkJBaDdDRG9MWm05eWJXRjBTU0lJYW5CbkJqb0dSVlE2RW5KbGMybDZaVjkwYjE5bWFYUmJCMmtDV0FKcEFsZ0NPZ3B6WVhabGNuc0hPZ3B6ZEhKcGNGUTZESEYxWVd4cGRIbHBVQT09IiwiZXhwIjpudWxsLCJwdXIiOiJ2YXJpYXRpb24ifX0=--4436de139bc7e6f97566b204323b08cef8752598/TOR80WVi95K_photo_3d_01.jpg",
    stock: 0,
    tags: ["тумба", "мебель", "torr", "iddis", "дуб верона", "белый"]
  },
  {
    id: "112867",
    name: "Тумба подвесная Torr макадамия орех 80 см TOR80DMi95K",
    category: "Мебель",
    price: 39490.0,
    description: "Просторный подвесной премиум комплект Torr шириной 80 см. Стильное сочетание темно-серого фасада с влагостойкой столешницей МДФ макадамия орех.",
    rating: 4.8,
    image: "https://materials.ru/rails/active_storage/representations/redirect/eyJfcmFpbHMiOnsibWVzc2FnZSI6IkJBaHBBNmdZZHc9PSIsImV4cCI6bnVsbCwicHVyIjoiYmxvYl9pZCJ9fQ==--12223d2df65babc6ac372bdfa398724dee329b8a/eyJfcmFpbHMiOnsibWVzc2FnZSI6IkJBaDdDRG9MWm05eWJXRjBTU0lJYW5CbkJqb0dSVlE2RW5KbGMybDZaVjkwYjE5bWFYUmJCMmtDV0FKcEFsZ0NPZ3B6WVhabGNuc0hPZ3B6ZEhKcGNGUTZESEYxWVd4cGRIbHBVQT09IiwiZXhwIjpudWxsLCJwdXIiOiJ2YXJpYXRpb24ifX0=--4436de139bc7e6f97566b204323b08cef8752598/TOR80DMi95K_photo_3d_01.jpg",
    stock: 0,
    tags: ["тумба", "мебель", "torr", "iddis", "орех", "серый"]
  },
  {
    id: "112869",
    name: "Тумба подвесная Torr белая матовая 70 см TOR70WMi95K",
    category: "Мебель",
    price: 34690.0,
    description: "Компактная матовая белая тумба Torr шириной 70 см. Комплектуется качественной столешницей МДФ цвета макадамия орех, влагостойким подвесным корпусом и фурнитурой Hettich.",
    rating: 4.6,
    image: "https://materials.ru/rails/active_storage/representations/redirect/eyJfcmFpbHMiOnsibWVzc2FnZSI6IkJBaHBBN1FZZHc9PSIsImV4cCI6bnVsbCwicHVyIjoiYmxvYl9pZCJ9fQ==--091ace530cf14e83896e4f5fe98d827bb7f20286/eyJfcmFpbHMiOnsibWVzc2FnZSI6IkJBaDdDRG9MWm05eWJXRjBTU0lJYW5CbkJqb0dSVlE2RW5KbGMybDZaVjkwYjE5bWFYUmJCMmtDV0FKcEFsZ0NPZ3B6WVhabGNuc0hPZ3B6ZEhKcGNGUTZESEYxWVd4cGRIbHBVQT09IiwiZXhwIjpudWxsLCJwdXIiOiJ2YXJpYXRpb24ifX0=--4436de139bc7e6f97566b204323b08cef8752598/TOR70WMi95K_photo_3d_01.jpg",
    stock: 0,
    tags: ["тумба", "мебель", "torr", "iddis", "орех", "белый"]
  },
  {
    id: "112871",
    name: "Тумба подвесная Torr макадамия орех 60 см TOR60WMi95K",
    category: "Мебель",
    price: 31690.0,
    description: "Компактный комплект мебели Torr шириной 60 см. Идеяльное решение для небольших санузлов. Идёт со столешницей МДФ макадамия орех и выдвижным ящиком с доводчиком.",
    rating: 4.6,
    image: "https://materials.ru/rails/active_storage/representations/redirect/eyJfcmFpbHMiOnsibWVzc2FnZSI6IkJBaHBBODhZZHc9PSIsImV4cCI6bnVsbCwicHVyIjoiYmxvYl9pZCJ9fQ==--7729150712394eb7a9359cd664f14d792b4a1b94/eyJfcmFpbHMiOnsibWVzc2FnZSI6IkJBaDdDRG9MWm05eWJXRjBTU0lJYW5CbkJqb0dSVlE2RW5KbGMybDZaVjkwYjE5bWFYUmJCMmtDV0FKcEFsZ0NPZ3B6WVhabGNuc0hPZ3B6ZEhKcGNGUTZESEYxWVd4cGRIbHBVQT09IiwiZXhwIjpudWxsLCJwdXIiOiJ2YXJpYXRpb24ifX0=--4436de139bc7e6f97566b204323b08cef8752598/TOR60WMi95K_photo_3d_01.jpg",
    stock: 0,
    tags: ["тумба", "мебель", "torr", "iddis", "орех", "белый"]
  },
  {
    id: "112874",
    name: "Тумба подвесная Torr дуб верона 70 см TOR70WVi95K",
    category: "Мебель",
    price: 34690.0,
    description: "Подвесная тумба Torr 70 см со столешницей МДФ в благородном цвете дуб верона. Белый матовый влагостойкий фасад, оригинальная австрийская фурнитура с мягким закрыванием.",
    rating: 4.7,
    image: "https://materials.ru/rails/active_storage/representations/redirect/eyJfcmFpbHMiOnsibWVzc2FnZSI6IkJBaHBBNit3WmR3PT0iLCJleHAiOm51bGwsInB1ciI6ImJsb2JfaWQifX0=--61f1b4c99bf91d6d8937bb41a27786132bad71a8/eyJfcmFpbHMiOnsibWVzc2FnZSI6IkJBaDdDRG9MWm05eWJXRjBTU0lJYW5CbkJqb0dSVlE2RW5KbGMybDZaVjkwYjE5bWFYUmJCMmtDV0FKcEFsZ0NPZ3B6WVhabGNuc0hPZ3B6ZEhKcGNGUTZESEYxWVd4cGRIbHBVQT09IiwiZXhwIjpudWxsLCJwdXIiOiJ2YXJpYXRpb24ifX0=--4436de139bc7e6f97566b204323b08cef8752598/TOR70WVi95K_photo_3d_01.jpg",
    stock: 0,
    tags: ["тумба", "мебель", "torr", "iddis", "дуб верона", "белый"]
  },
  {
    id: "112875",
    name: "Тумба подвесная Torr дуб верона 60 см TOR60WVi95K",
    category: "Мебель",
    price: 31690.0,
    description: "Небольшая подвесная тумба Torr шириной 60 см. Белый матовый корпус со столешницей МДФ в текстуре дуб верона. Удобное хранение в ванной комнате.",
    rating: 4.5,
    image: "https://materials.ru/rails/active_storage/representations/redirect/eyJfcmFpbHMiOnsibWVzc2FnZSI6IkJBaHBBLzVZZHc9PSIsImV4cCI6bnVsbCwicHVyIjoiYmxvYl9pZCJ9fQ==--e7fea0ecdf1b3deb04441ee9109e71eb3581f0c2/eyJfcmFpbHMiOnsibWVzc2FnZSI6IkJBaDdDRG9MWm05eWJXRjBTU0lJYW5CbkJqb0dSVlE2RW5KbGMybDZaVjkwYjE5bWFYUmJCMmtDV0FKcEFsZ0NPZ3B6WVhabGNuc0hPZ3B6ZEhKcGNGUTZESEYxWVd4cGRIbHBVQT09IiwiZXhwIjpudWxsLCJwdXIiOiJ2YXJpYXRpb24ifX0=--4436de139bc7e6f97566b204323b08cef8752598/TOR60WVi95K_photo_3d_01.jpg",
    stock: 0,
    tags: ["тумба", "мебель", "torr", "iddis", "дуб верона", "белый"]
  },
  {
    id: "112876",
    name: "Безободковый подвесной унитаз IDDIS Calipso CALRNSEi25",
    category: "Унитазы",
    price: 18990.0,
    description: "Безободковый подвесной унитаз Calipso из санитарного фарфора. Округлая эргономичная форма чаши, каскадный смыв, тонкое сиденье из ультрапрочного дюропласта с микролифтом SoftClose и функцией быстрого съема.",
    rating: 4.8,
    image: "https://materials.ru/rails/active_storage/representations/redirect/eyJfcmFpbHMiOnsibWVzc2FnZSI6IkJBaHBBMDZaZHc9PSIsImV4cCI6bnVsbCwicHVyIjoiYmxvYl9pZCJ9fQ==--6727cbb64713300733e4f8015490c7d59b61fdac/eyJfcmFpbHMiOnsibWVzc2FnZSI6IkJBaDdDRG9MWm05eWJXRjBTU0lJYW5CbkJqb0dSVlE2RW5KbGMybDZaVjkwYjE5bWFYUmJCMmtDV0FKcEFsZ0NPZ3B6WVhabGNuc0hPZ3B6ZEhKcGNGUTZESEYxWVd4cGRIbHBVQT09IiwiZXhwIjpudWxsLCJwdXIiOiJ2YXJpYXRpb24ifX0=--4436de139bc7e6f97566b204323b08cef8752598/CALRNSEi25_photo_3d_01.jpg",
    stock: 15,
    tags: ["унитаз", "подвесной", "безободковый", "iddis", "calipso"]
  },
  {
    id: "112877",
    name: "Безободковый подвесной унитаз IDDIS Blanco BLARNSEi25",
    category: "Унитазы",
    price: 18990.0,
    description: "Унитаз подвесной Blanco из высококачественного сантехнического фарфора со сверхпрочной глазурью. Оборудован каскадным типом смыва и сиденьем-микролифтом из дюропласта.",
    rating: 4.8,
    image: "https://materials.ru/rails/active_storage/representations/redirect/eyJfcmFpbHMiOnsibWVzc2FnZSI6IkJBaHBBMDRaZHc9PSIsImV4cCI6bnVsbCwicHVyIjoiYmxvYl9pZCJ9fQ==--7481ecdb5611f1a93c0b6c8358c63d9995915ebb/eyJfcmFpbHMiOnsibWVzc2FnZSI6IkJBaDdDRG9MWm05eWJXRjBTU0lJYW5CbkJqb0dSVlE2RW5KbGMybDZaVjkwYjE5bWFYUmJCMmtDV0FKcEFsZ0NPZ3B6WVhabGNuc0hPZ3B6ZEhKcGNGUTZESEYxWVd4cGRIbHBVQT09IiwiZXhwIjpudWxsLCJwdXIiOiJ2YXJpYXRpb24ifX0=--4436de139bc7e6f97566b204323b08cef8752598/BLARNSEi25_photo_3d_01.jpg",
    stock: 15,
    tags: ["унитаз", "подвесной", "безободковый", "iddis", "blanco"]
  },
  {
    id: "112879",
    name: "Душевая система с тропическим душем IDDIS Aiger AIGSB3Fi06",
    category: "Душевые стойки",
    price: 31990.0,
    description: "Премиальная настенная душевая система Aiger из прочной хромированной латуни. Хромированная стойка регулируется по высоте (113-145 см), верхний круглый тропический душ диаметром 22.8 см со сверхпрочными силиконовыми форсунками Easy Clean и удобной лейкой.",
    rating: 4.9,
    image: "https://materials.ru/rails/active_storage/representations/redirect/eyJfcmFpbHMiOnsibWVzc2FnZSI6IkJBaHBBLzhaZHc9PSIsImV4cCI6bnVsbCwicHVyIjoiYmxvYl9pZCJ9fQ==--382321c442f6fa14f7ba40a55a2a10291c0540eb/eyJfcmFpbHMiOnsibWVzc2FnZSI6IkJBaDdDRG9MWm05eWJXRjBTU0lJYW5CbkJqb0dSVlE2RW5KbGMybDZaVjkwYjE5bWFYUmJCMmtDV0FKcEFsZ0NPZ3B6WVhabGNuc0hPZ3B6ZEhKcGNGUTZESEYxWVd4cGRIbHBVQT09IiwiZXhwIjpudWxsLCJwdXIiOiJ2YXJpYXRpb24ifX0=--4436de139bc7e6f97566b204323b08cef8752598/AIGSB3Fi06_photo_3d_01.jpg",
    stock: 15,
    tags: ["душевая система", "iddis", "aiger", "тропический душ", "латунь"]
  }
];

export const DEFAULT_FAQS: FAQItem[] = [
  {
    id: "delivery-faq",
    question: "Каковы условия и стоимость доставки по Москве?",
    answer: "Доставка сантехники и стройматериалов по Москве в пределах МКАД стоит 500 рублей. При заказе на сумму от 15 000 рублей доставка осуществляется абсолютно БЕСПЛАТНО! Возможна экспресс-доставка день в день или самовывоз с нашего склада."
  },
  {
    id: "install-faq",
    question: "Предоставляете ли вы услуги по установке сантехники?",
    answer: "Да! Мы имеем собственный штат сертифицированных мастеров-сантехников. Выполняем профессиональный монтаж смесителей (от 1 500 ₽), сборку систем инсталляций, душевых кабин и ванн. Гарантия на монтажные работы составляет 2 года."
  },
  {
    id: "return-faq",
    question: "Можно ли вернуть или обменять излишки материалов или неподошедший товар?",
    answer: "Конечно! Вы можете оформить возврат или обмен любого неиспользованного товара в заводской упаковке в течение 14 дней с момента нашей доставки. Строительные смеси и плитку в запечатанных коробках можно вернуть в течение 30 дней."
  },
  {
    id: "payment-faq",
    question: "Какие способы оплаты доступны для физлиц и юрлиц?",
    answer: "Мы принимаем оплату наличными или картой при получении, онлайн-оплату картами МИР/Visa/Mastercard, Систему быстрых платежей (СБП), беспроцентную рассрочку, а также оплату по безналичному расчету с НДС для юридических лиц."
  }
];

export const DEFAULT_WIDGET_CONFIG: WidgetCustomization = {
  botName: "Помощник Materials.ru",
  welcomeMessage: "Здравствуйте! Я помогу подобрать товары для ремонта и сантехники на Materials.ru. Напишите, что вы ищете: смеситель, душевую систему, раковину, ванну, унитаз, мебель для ванной или другой товар.",
  primaryColor: "#1f6feb", // Materials.ru blue
  accentColor: "#10b981"  // Emerald
};

export const INITIAL_SESSION: UserSessionContext = {
  userId: "materials-user-9877",
  userName: "Александр",
  lastActive: new Date().toISOString(),
  summary: "Покупатель Александр. Подбирает душевой комплект и инсталляцию марки IDDIS для совмещенного санузла.",
  cart: [
    { productId: "112879", quantity: 1 }
  ],
  orderStatus: {
    orderId: "ORD-7622-MAT",
    status: "Processing",
    items: ["Душевая система с тропическим душем IDDIS Aiger AIGSB3Fi06"],
    date: "2026-06-04"
  }
};

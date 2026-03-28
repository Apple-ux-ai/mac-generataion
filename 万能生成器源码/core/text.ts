// Simplified data for demonstration
const SURNAMES = '李王张刘陈杨赵黄周吴徐孙胡朱高林何郭马罗梁宋郑谢韩唐冯于董萧程曹袁邓许傅沈曾彭吕苏卢蒋蔡贾丁魏薛叶阎余潘杜戴夏钟汪田任姜范方石姚谭廖邹熊金陆郝孔白崔康毛邱秦江史顾侯邵孟龙万段雷钱汤尹黎易常武乔贺赖龚文';
const MALE_NAMES = '伟刚勇毅俊峰强军平保东文辉力明永健世广志义兴良海山仁波宁贵福生龙元全国胜学祥才发武新利清飞彬富顺信子杰涛昌成康星光天达安岩中茂进林有坚和彪博诚先敬震振壮会思群豪心邦承乐绍功松善厚庆磊民友裕河哲江超浩亮政谦亨奇固之轮翰朗伯宏言若鸣朋斌梁栋维启克伦翔旭鹏泽晨辰士以建家致树炎德行时泰盛雄琛钧冠策腾楠榕风航弘';
const FEMALE_NAMES = '秀娟英华慧巧美娜静淑惠珠翠雅芝玉萍红娥玲芬芳燕彩春菊兰凤洁梅琳素云莲真环雪荣爱妹霞香月莺媛艳瑞凡佳嘉琼勤珍贞莉桂娣叶璧璐娅琦晶妍茜秋珊莎锦黛青倩婷姣婉娴瑾颖露瑶怡婵雁蓓纨仪荷丹蓉眉君琴蕊薇菁梦岚苑婕馨瑗琰韵融园艺咏卿聪澜纯毓悦昭冰爽琬茗羽希宁欣飘育滢馥筠柔竹霭凝晓欢霄枫芸菲寒伊亚宜可姬舒影荔枝思丽';

export interface NameOptions {
  type: 'modern' | 'ancient';
  gender: 'male' | 'female' | 'random';
  count: number;
  surname?: string;
  nameLength?: number; // Total length including surname (usually 2 or 3)
}

export function generateName(options: NameOptions): string[] {
  const result: string[] = [];
  const { type, gender, count, surname, nameLength = 3 } = options;

  for (let i = 0; i < count; i++) {
    let currentSurname = surname;
    if (!currentSurname) {
      if (type === 'modern') {
        currentSurname = SURNAMES[Math.floor(Math.random() * SURNAMES.length)];
      } else {
        // Simple fallback for ancient if mixed (not fully implementing ancient logic here as it's separate tool usually)
        currentSurname = SURNAMES[Math.floor(Math.random() * SURNAMES.length)];
      }
    }

    let currentGender = gender;
    if (currentGender === 'random') {
      currentGender = Math.random() > 0.5 ? 'male' : 'female';
    }

    let chars = '';
    if (type === 'modern') {
      chars = currentGender === 'male' ? MALE_NAMES : FEMALE_NAMES;
    } else {
      chars = currentGender === 'male' ? MALE_NAMES : FEMALE_NAMES; // Fallback
    }

    // Calculate given name length
    // If nameLength is specified and > 0, use it. Otherwise default to random total length 2-4.
    let givenLen = 0;
    if (nameLength && nameLength > 0) {
        givenLen = nameLength - currentSurname.length;
        if (givenLen < 1) givenLen = 1; // Minimum 1 char given name
    } else {
        // Random total length between 2 and 4
        const targetTotalLen = Math.floor(Math.random() * 3) + 2; // 2, 3, or 4
        givenLen = targetTotalLen - currentSurname.length;
        if (givenLen < 1) givenLen = 1;
    }

    let name = '';
    for (let j = 0; j < givenLen; j++) {
      name += chars[Math.floor(Math.random() * chars.length)];
    }

    result.push(currentSurname + name);
  }

  return result;
}

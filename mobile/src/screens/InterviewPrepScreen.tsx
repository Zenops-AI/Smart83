import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';
import { useQuery, useMutation } from '@tanstack/react-query';
import { interviewPrep, InterviewQuestion, InterviewFeedback } from '../services/interviewPrep';

export const InterviewPrepScreen: React.FC<{ route: any }> = ({ route }) => {
  const jobId = route?.params?.jobId || 'default_job';
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [showFeedback, setShowFeedback] = useState(false);

  const { data: questions, isLoading: loadingQuestions } = useQuery({
    queryKey: ['interviewQuestions', jobId],
    queryFn: () => interviewPrep.generateQuestions(jobId),
  });

  const feedbackMutation = useMutation({
    mutationFn: (text: string) => 
      interviewPrep.analyzeAnswer(questions![currentQuestionIndex].id, text),
    onSuccess: () => setShowFeedback(true),
  });

  if (loadingQuestions) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4F46E5" />
        <Text style={styles.loadingText}>Generating AI questions...</Text>
      </View>
    );
  }

  const currentQuestion = questions?.[currentQuestionIndex];

  if (showFeedback && feedbackMutation.data) {
    const feedback = feedbackMutation.data;
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <View style={styles.feedbackHeader}>
          <Text style={styles.scoreText}>{feedback.score}%</Text>
          <Text style={styles.scoreLabel}>AI Readiness Score</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Strengths</Text>
          {feedback.strengths.map((s, i) => (
            <Text key={i} style={styles.bullet}>• {s}</Text>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Areas for Improvement</Text>
          {feedback.improvements.map((imp, i) => (
            <Text key={i} style={styles.bullet}>• {imp}</Text>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>AI Suggested Answer</Text>
          <Text style={styles.sampleAnswer}>{feedback.sampleAnswer}</Text>
        </View>

        <TouchableOpacity 
          style={styles.primaryButton}
          onPress={() => {
            setShowFeedback(false);
            setAnswer('');
            if (currentQuestionIndex < questions!.length - 1) {
              setCurrentQuestionIndex(prev => prev + 1);
            }
          }}
        >
          <Text style={styles.buttonText}>Next Question</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.progressContainer}>
          <Text style={styles.progressText}>Question {currentQuestionIndex + 1} of {questions?.length}</Text>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${((currentQuestionIndex + 1) / (questions?.length || 1)) * 100}%` }]} />
          </View>
        </View>

        <View style={styles.questionCard}>
          <Text style={styles.categoryBadge}>{currentQuestion?.category}</Text>
          <Text style={styles.questionText}>{currentQuestion?.question}</Text>
          <View style={styles.tipBox}>
            <Text style={styles.tipTitle}>AI Tip:</Text>
            <Text style={styles.tipText}>{currentQuestion?.tips}</Text>
          </View>
        </View>

        <TextInput
          style={styles.input}
          placeholder="Type your answer here..."
          multiline
          numberOfLines={6}
          value={answer}
          onChangeText={setAnswer}
        />
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity 
          style={[styles.primaryButton, !answer && styles.disabledButton]}
          onPress={() => feedbackMutation.mutate(answer)}
          disabled={!answer || feedbackMutation.isPending}
        >
          {feedbackMutation.isPending ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.buttonText}>Get AI Feedback</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  content: { padding: 20 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, color: '#6B7280' },
  progressContainer: { marginBottom: 24 },
  progressText: { fontSize: 14, color: '#6B7280', marginBottom: 8 },
  progressBar: { height: 6, backgroundColor: '#E5E7EB', borderRadius: 3 },
  progressFill: { height: '100%', backgroundColor: '#4F46E5', borderRadius: 3 },
  questionCard: { backgroundColor: '#FFF', padding: 20, borderRadius: 16, marginBottom: 20, elevation: 2 },
  categoryBadge: { color: '#4F46E5', fontWeight: 'bold', fontSize: 12, marginBottom: 8 },
  questionText: { fontSize: 18, fontWeight: 'bold', color: '#111827', marginBottom: 16 },
  tipBox: { backgroundColor: '#EEF2FF', padding: 12, borderRadius: 8 },
  tipTitle: { fontWeight: 'bold', color: '#4338CA', fontSize: 13 },
  tipText: { color: '#4338CA', fontSize: 13 },
  input: { backgroundColor: '#FFF', borderRadius: 12, padding: 16, fontSize: 16, textAlignVertical: 'top', borderWidth: 1, borderColor: '#E5E7EB' },
  footer: { padding: 20, backgroundColor: '#FFF', borderTopWidth: 1, borderTopColor: '#E5E7EB' },
  primaryButton: { backgroundColor: '#4F46E5', paddingVertical: 16, borderRadius: 12, alignItems: 'center' },
  disabledButton: { backgroundColor: '#A5B4FC' },
  buttonText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  feedbackHeader: { alignItems: 'center', marginVertical: 24 },
  scoreText: { fontSize: 48, fontWeight: 'bold', color: '#10B981' },
  scoreLabel: { fontSize: 16, color: '#6B7280' },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#111827', marginBottom: 12 },
  bullet: { fontSize: 15, color: '#4B5563', marginBottom: 8, lineHeight: 22 },
  sampleAnswer: { fontSize: 15, color: '#4B5563', fontStyle: 'italic', backgroundColor: '#F3F4F6', padding: 16, borderRadius: 12 },
});
